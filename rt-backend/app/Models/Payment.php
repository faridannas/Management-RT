<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable = [
        'house_id',
        'resident_id',
        'fee_type',
        'amount',
        'payment_date',
        'period_month',
        'period_year',
        'status',
        'notes',
    ];

    protected $casts = [
        'payment_date' => 'date',
        'amount'       => 'decimal:2',
    ];

    public function house(): BelongsTo
    {
        return $this->belongsTo(House::class);
    }

    public function resident(): BelongsTo
    {
        return $this->belongsTo(Resident::class);
    }

    /** Label fee type dalam Bahasa Indonesia */
    public function getFeeTypeLabelAttribute(): string
    {
        return match ($this->fee_type) {
            'satpam'    => 'Iuran Satpam',
            'kebersihan' => 'Iuran Kebersihan',
            default     => $this->fee_type,
        };
    }
}
