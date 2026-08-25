<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\HouseController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ResidentController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])->name('auth.login');

Route::get('/residents/{resident}/ktp', [ResidentController::class, 'ktp'])->name('residents.ktp');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/residents', [ResidentController::class, 'index']);
    Route::post('/residents', [ResidentController::class, 'store']);
    Route::get('/residents/{resident}', [ResidentController::class, 'show']);
    Route::put('/residents/{resident}', [ResidentController::class, 'update']);

    Route::get('/houses', [HouseController::class, 'index']);
    Route::get('/houses/{house}', [HouseController::class, 'show']);
    Route::post('/houses/{house}/occupy', [HouseController::class, 'occupy']);
    Route::post('/houses/{house}/vacate', [HouseController::class, 'vacate']);
    Route::get('/houses/{house}/history', [HouseController::class, 'history']);

    Route::get('/payments', [PaymentController::class, 'index']);
    Route::post('/payments', [PaymentController::class, 'store']);

    Route::get('/expenses', [ExpenseController::class, 'index']);
    Route::post('/expenses', [ExpenseController::class, 'store']);

    Route::get('/reports/summary', [ReportController::class, 'summary']);
    Route::get('/reports/monthly', [ReportController::class, 'monthly']);
});
