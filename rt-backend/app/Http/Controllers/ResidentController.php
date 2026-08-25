<?php

namespace App\Http\Controllers;

use App\Models\Resident;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ResidentController extends Controller
{
    public function index(): JsonResponse
    {
        $residents = Resident::query()
            ->with('activeOccupancy.house')
            ->when(request('search'), function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('full_name', 'like', "%{$search}%")
                        ->orWhere('phone_number', 'like', "%{$search}%");
                });
            })
            ->when(request('type'), function ($query, $type) {
                $query->where('resident_type', $type);
            })
            ->latest()
            ->get();

        return response()->json($residents->map(fn (Resident $resident) => $this->transform($resident))->values());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'full_name'     => ['required', 'string', 'max:255'],
            'ktp_image'     => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'resident_type' => ['required', Rule::in(['tetap', 'kontrak'])],
            'phone_number'  => ['required', 'string', 'max:20', 'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
            'is_married'    => ['sometimes', 'boolean'],
        ]);

        if ($request->hasFile('ktp_image')) {
            $validated['ktp_image_path'] = $request->file('ktp_image')->store('ktp');
        }
        unset($validated['ktp_image']);

        $resident = Resident::create($validated);

        return response()->json($this->transform($resident->load('activeOccupancy.house')), 201);
    }

    public function show(Resident $resident): JsonResponse
    {
        $resident->load([
            'activeOccupancy.house',
            'occupancies.house',
            'payments' => fn ($query) => $query->latest('payment_date'),
        ]);

        return response()->json($this->transform($resident));
    }

    public function update(Request $request, Resident $resident): JsonResponse
    {
        $validated = $request->validate([
            'full_name'     => ['sometimes', 'string', 'max:255'],
            'ktp_image'     => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
            'resident_type' => ['sometimes', Rule::in(['tetap', 'kontrak'])],
            'phone_number'  => ['sometimes', 'string', 'max:20', 'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
            'is_married'    => ['sometimes', 'boolean'],
        ]);

        if ($request->hasFile('ktp_image')) {
            if ($resident->ktp_image_path && Storage::exists($resident->ktp_image_path)) {
                Storage::delete($resident->ktp_image_path);
            }
            $validated['ktp_image_path'] = $request->file('ktp_image')->store('ktp');
        }
        unset($validated['ktp_image']);

        $resident->update($validated);

        return response()->json($this->transform($resident->load('activeOccupancy.house')));
    }

    public function ktp(Resident $resident)
    {
        abort_if(! $resident->ktp_image_path || ! Storage::exists($resident->ktp_image_path), 404, 'Foto KTP tidak ditemukan.');

        return response()->file(Storage::path($resident->ktp_image_path));
    }

    private function transform(Resident $resident): array
    {
        $activeOccupancy = $resident->activeOccupancy;

        return [
            'id'             => $resident->id,
            'full_name'      => $resident->full_name,
            'ktp_image_path' => $resident->ktp_image_path,
            'resident_type'  => $resident->resident_type,
            'phone_number'   => $resident->phone_number,
            'is_married'     => $resident->is_married,
            'current_house'  => $activeOccupancy ? [
                'id'           => $activeOccupancy->house->id,
                'house_number' => $activeOccupancy->house->house_number,
                'start_date'   => $activeOccupancy->start_date?->toDateString(),
            ] : null,
            'created_at'     => $resident->created_at?->toISOString(),
        ];
    }
}
