<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Expense extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'amount',
        'expense_date',
        'category',
        'description',
    ];

    protected $casts = [
        'expense_date' => 'date',
        'amount'       => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function getCategoryLabelAttribute(): string
    {
        return match ($this->category) {
            'gaji_satpam'      => 'Gaji Satpam',
            'listrik_pos'      => 'Listrik Pos',
            'perbaikan_jalan'  => 'Perbaikan Jalan',
            'perbaikan_selokan' => 'Perbaikan Selokan',
            'lain_lain'        => 'Lain-lain',
            default            => $this->category,
        };
    }
}
