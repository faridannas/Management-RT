<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ExpenseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $expenses = Expense::query()
            ->with('user:id,name')
            ->when($request->filled('month'), fn ($q) => $q->whereMonth('expense_date', $request->integer('month')))
            ->when($request->filled('year'), fn ($q) => $q->whereYear('expense_date', $request->integer('year')))
            ->when($request->filled('category'), fn ($q) => $q->where('category', $request->query('category')))
            ->orderByDesc('expense_date')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Expense $expense) => [
                'id'              => $expense->id,
                'title'           => $expense->title,
                'amount'          => (float) $expense->amount,
                'expense_date'    => $expense->expense_date?->toDateString(),
                'category'        => $expense->category,
                'category_label'  => $expense->category_label,
                'description'     => $expense->description,
                'user'            => $expense->user ? ['name' => $expense->user->name] : null,
            ]);

        return response()->json($expenses->values());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'        => ['required', 'string', 'max:255'],
            'amount'       => ['required', 'numeric', 'min:0.01', 'max:9999999999.99'],
            'expense_date' => ['required', 'date'],
            'category'     => ['required', Rule::in(['gaji_satpam', 'listrik_pos', 'perbaikan_jalan', 'perbaikan_selokan', 'lain_lain'])],
            'description'  => ['nullable', 'string', 'max:2000'],
        ]);

        $expense = $request->user()->expenses()->create($validated);

        return response()->json([
            'id'             => $expense->id,
            'title'          => $expense->title,
            'amount'         => (float) $expense->amount,
            'expense_date'   => $expense->expense_date?->toDateString(),
            'category'       => $expense->category,
            'category_label' => $expense->category_label,
            'description'    => $expense->description,
            'user'           => ['name' => $expense->user?->name],
        ], 201);
    }
}
