<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class House extends Model
{
    protected $fillable = [
        'house_number',
        'status',
    ];

    public function occupancies(): HasMany
    {
        return $this->hasMany(Occupancy::class);
    }

    /** Penghuni yang sedang aktif menempati rumah ini */
    public function activeOccupancy(): HasOne
    {
        return $this->hasOne(Occupancy::class)->where('is_active', true)->with('resident');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
