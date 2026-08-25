<?php

namespace Database\Seeders;

use App\Models\House;
use Illuminate\Database\Seeder;

class HouseSeeder extends Seeder
{
    /**
     * Seed 20 unit rumah sesuai PRD: A-01 s/d D-05
     * Blok A: 5 rumah, Blok B: 5 rumah, Blok C: 5 rumah, Blok D: 5 rumah
     */
    public function run(): void
    {
        $blocks = ['A', 'B', 'C', 'D'];

        foreach ($blocks as $block) {
            for ($i = 1; $i <= 5; $i++) {
                House::firstOrCreate(
                    ['house_number' => $block . '-' . str_pad($i, 2, '0', STR_PAD_LEFT)],
                    ['status' => 'tidak_dihuni']
                );
            }
        }
    }
}
