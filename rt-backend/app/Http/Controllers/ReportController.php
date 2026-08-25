<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\Payment;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $year = $request->integer('year') ?: (int) now()->format('Y');
        $start = CarbonImmutable::create($year)->startOfYear();

        $months = collect(range(0, 11))->map(function (int $offset) use ($start) {
            $monthStart = $start->addMonths($offset);
            [$periodYear, $periodMonth] = [(int) $monthStart->format('Y'), (int) $monthStart->format('n')];

            $income = Payment::query()
                ->where('status', 'lunas')
                ->where('period_year', $periodYear)
                ->where('period_month', $periodMonth)
                ->sum('amount');

            $expense = Expense::query()
                ->whereYear('expense_date', $periodYear)
                ->whereMonth('expense_date', $periodMonth)
                ->sum('amount');

            return [
                'period'   => $monthStart->translatedFormat('M Y'),
                'income'   => (float) $income,
                'expense'  => (float) $expense,
            ];
        });

        $cumulative = 0;
        $chart = $months->map(function (array $month) use (&$cumulative) {
            $cumulative += ($month['income'] - $month['expense']);

            return $month + ['balance' => $cumulative];
        });

        return response()->json($chart->values());
    }

    public function monthly(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'month' => ['required', 'integer', 'between:1,12'],
            'year'  => ['required', 'integer', 'digits:4'],
        ]);

        [$month, $year] = [$validated['month'], $validated['year']];

        $payments = Payment::query()
            ->with(['house:id,house_number', 'resident:id,full_name'])
            ->where('status', 'lunas')
            ->where('period_year', $year)
            ->where('period_month', $month)
            ->orderByDesc('payment_date')
            ->get()
            ->map(fn (Payment $payment) => [
                'id'             => $payment->id,
                'type'           => 'pemasukan',
                'house_number'   => $payment->house?->house_number,
                'resident_name'  => $payment->resident?->full_name,
                'fee_type_label' => $payment->fee_type_label,
                'amount'         => (float) $payment->amount,
                'date'           => $payment->payment_date?->toDateString(),
                'notes'          => $payment->notes,
            ]);

        $expenses = Expense::query()
            ->with('user:id,name')
            ->whereYear('expense_date', $year)
            ->whereMonth('expense_date', $month)
            ->orderByDesc('expense_date')
            ->get()
            ->map(fn (Expense $expense) => [
                'id'             => $expense->id,
                'type'           => 'pengeluaran',
                'title'          => $expense->title,
                'category_label' => $expense->category_label,
                'recorded_by'    => $expense->user?->name,
                'amount'         => (float) $expense->amount,
                'date'           => $expense->expense_date?->toDateString(),
                'description'    => $expense->description,
            ]);

        $totalIncome = (float) $payments->sum('amount');
        $totalExpense = (float) $expenses->sum('amount');

        return response()->json([
            'data' => [
                'period'        => ['month' => $month, 'year' => $year],
                'total_income'  => $totalIncome,
                'total_expense' => $totalExpense,
                'net'           => $totalIncome - $totalExpense,
                'income_detail' => $payments,
                'expense_detail'=> $expenses,
            ],
        ]);
    }
}
