<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'hakamfahmi6@gmail.com'],
            [
                'name' => 'Fahmi Hakam',
                'password' => Hash::make('password'),
                'phone' => '081234567890',
                'address' => 'Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213',
                'is_admin' => true,
            ]
        );
    }
}
