<?php

namespace App\Http\Controllers;

use App\Models\House;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    private const FEE_AMOUNTS = [
        'satpam'     => 100000,
        'kebersihan' => 15000,
    ];

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::query()
            ->with(['house', 'resident'])
            ->when($request->filled('house_id'), fn ($q) => $q->where('house_id', $request->integer('house_id')))
            ->when($request->filled('resident_id'), fn ($q) => $q->where('resident_id', $request->integer('resident_id')))
            ->when($request->filled('fee_type'), fn ($q) => $q->where('fee_type', $request->query('fee_type')))
            ->when($request->filled('year'), fn ($q) => $q->where('period_year', $request->integer('year')))
            ->orderByDesc('period_year')
            ->orderByDesc('period_month')
            ->latest('id')
            ->get()
            ->map(fn (Payment $payment) => $this->transform($payment));

        return response()->json($payments->values());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'house_id'      => ['required', 'integer', Rule::exists('houses', 'id')],
            'fee_type'      => ['required', Rule::in(['satpam', 'kebersihan'])],
            'payment_date'  => ['required', 'date'],
            'period_months' => ['sometimes', 'integer', 'min:1', 'max:12'],
            'period_month'  => ['required', 'integer', 'between:1,12'],
            'period_year'   => ['required', 'integer', 'digits:4'],
            'notes'         => ['nullable', 'string', 'max:1000'],
        ]);

        $house = DB::transaction(function () use ($request, $validated) {
            $house = House::findOrFail($validated['house_id']);

            if ($house->status !== 'dihuni') {
                abort(422, 'Tagihan hanya dapat dicatat untuk rumah yang sedang dihuni.');
            }

            $activeOccupancy = $house->activeOccupancy()->first();

            if (! $activeOccupancy) {
                abort(422, "Rumah {$house->house_number} belum memiliki penghuni aktif.");
            }

            $monthsCount = (int) ($validated['period_months'] ?? 1);
            $startMonth = (int) $validated['period_month'];
            $startYear = (int) $validated['period_year'];
            $amount = self::FEE_AMOUNTS[$validated['fee_type']];
            $status = $validated['status'] ?? 'lunas';

            for ($offset = 0; $offset < $monthsCount; $offset++) {
                [$year, $month] = $this->shiftPeriod($startYear, $startMonth, $offset);

                $alreadyPaid = Payment::query()
                    ->where('house_id', $house->id)
                    ->where('fee_type', $validated['fee_type'])
                    ->where('period_year', $year)
                    ->where('period_month', $month)
                    ->where('status', 'lunas')
                    ->exists();

                if ($alreadyPaid && $status === 'lunas') {
                    continue;
                }

                Payment::updateOrCreate(
                    [
                        'house_id'     => $house->id,
                        'fee_type'     => $validated['fee_type'],
                        'period_year'  => $year,
                        'period_month' => $month,
                    ],
                    [
                        'resident_id'   => $activeOccupancy->resident_id,
                        'amount'        => $amount,
                        'payment_date'  => $validated['payment_date'],
                        'status'        => $status,
                        'notes'         => $validated['notes'] ?? null,
                    ],
                );
            }

            return [$house, $monthsCount];
        });

        [$house, $monthsCount] = $house;

        return response()->json([
            'message' => sprintf(
                '%d bulan iuran %s untuk rumah %s berhasil dicatat.',
                $monthsCount,
                $validated['fee_type'] === 'satpam' ? 'satpam' : 'kebersihan',
                $house->house_number,
            ),
        ], 201);
    }

    private function shiftPeriod(int $year, int $month, int $offset): array
    {
        $total = (($year * 12) + ($month - 1)) + $offset;

        return [intdiv($total, 12), ($total % 12) + 1];
    }

    private function transform(Payment $payment): array
    {
        return [
            'id'             => $payment->id,
            'house'          => $payment->house ? [
                'id'           => $payment->house->id,
                'house_number' => $payment->house->house_number,
            ] : null,
            'resident'       => $payment->resident ? [
                'id'        => $payment->resident->id,
                'full_name' => $payment->resident->full_name,
            ] : null,
            'fee_type'       => $payment->fee_type,
            'fee_type_label' => $payment->fee_type_label,
            'amount'         => (float) $payment->amount,
            'payment_date'   => $payment->payment_date?->toDateString(),
            'period_month'   => $payment->period_month,
            'period_year'    => $payment->period_year,
            'status'         => $payment->status,
            'notes'          => $payment->notes,
        ];
    }
}
