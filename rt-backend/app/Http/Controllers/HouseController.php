<?php

namespace App\Http\Controllers;

use App\Models\House;
use App\Models\Occupancy;
use App\Models\Payment;
use App\Models\Resident;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class HouseController extends Controller
{
    public function index(): JsonResponse
    {
        $houses = House::query()
            ->with('activeOccupancy.resident')
            ->orderBy('house_number')
            ->get()
            ->map(fn (House $house) => $this->transform($house));

        return response()->json($houses->values());
    }

    public function show(House $house): JsonResponse
    {
        return response()->json($this->transform($house->load('activeOccupancy.resident')));
    }

    public function occupy(Request $request, House $house): JsonResponse
    {
        $validated = $request->validate([
            'resident_id' => ['required', 'integer', Rule::exists('residents', 'id')],
            'start_date'  => ['required', 'date', 'before_or_equal:today'],
        ]);

        if ($house->status === 'dihuni') {
            return response()->json([
                'message' => "Rumah {$house->house_number} sudah dihuni. Akhiri penghuni aktif terlebih dahulu.",
            ], 422);
        }

        $resident = Resident::findOrFail($validated['resident_id']);

        $alreadyActive = Occupancy::query()
            ->where('resident_id', $resident->id)
            ->where('is_active', true)
            ->exists();

        if ($alreadyActive) {
            return response()->json([
                'message' => "{$resident->full_name} masih tercatat sebagai penghuni aktif rumah lain.",
            ], 422);
        }

        $occupancy = DB::transaction(function () use ($house, $resident, $validated) {
            Occupancy::create([
                'house_id'    => $house->id,
                'resident_id' => $resident->id,
                'start_date'  => $validated['start_date'],
                'is_active'   => true,
            ]);

            $house->update(['status' => 'dihuni']);

            return $house->activeOccupancy()->with('resident')->first();
        });

        return response()->json($this->transform($house->fresh(['activeOccupancy.resident'])), 201);
    }

    public function vacate(Request $request, House $house): JsonResponse
    {
        $validated = $request->validate([
            'end_date' => ['nullable', 'date', 'before_or_equal:today'],
        ]);

        $activeOccupancy = $house->activeOccupancy;

        if (! $activeOccupancy) {
            return response()->json([
                'message' => "Rumah {$house->house_number} memang tidak sedang dihuni.",
            ], 422);
        }

        DB::transaction(function () use ($activeOccupancy, $house, $validated) {
            $activeOccupancy->update([
                'end_date'  => $validated['end_date'] ?? now()->toDateString(),
                'is_active' => false,
            ]);

            $house->update(['status' => 'tidak_dihuni']);
        });

        return response()->json($this->transform($house->fresh()));
    }

    public function history(House $house): JsonResponse
    {
        $occupancies = $house->occupancies()
            ->with('resident')
            ->orderByDesc('start_date')
            ->get();

        $payments = Payment::query()
            ->where('house_id', $house->id)
            ->with('resident')
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->orderByDesc('payment_date')
            ->get();

        return response()->json([
            'id'           => $house->id,
            'house_number' => $house->house_number,
            'status'       => $house->status,
            'occupancies'  => $occupancies->values(),
            'payments'     => $payments,
        ]);
    }

    private function transform(House $house): array
    {
        $activeOccupancy = $house->activeOccupancy;

        return [
            'id'               => $house->id,
            'house_number'     => $house->house_number,
            'status'           => $house->status,
            'active_occupancy' => $activeOccupancy ? [
                'id'        => $activeOccupancy->id,
                'resident'  => [
                    'id'            => $activeOccupancy->resident->id,
                    'full_name'     => $activeOccupancy->resident->full_name,
                    'resident_type' => $activeOccupancy->resident->resident_type,
                    'phone_number'  => $activeOccupancy->resident->phone_number,
                ],
                'start_date' => $activeOccupancy->start_date?->toDateString(),
            ] : null,
        ];
    }
}
