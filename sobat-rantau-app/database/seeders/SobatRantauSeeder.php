<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\JobListing;
use App\Models\Housing;
use App\Models\Eatery;
use App\Models\Application;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SobatRantauSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Admin Sobat Rantau',
            'email' => 'admin@sobatrantau.id',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'phone' => '081234567890',
        ]);

        $mitra = User::create([
            'name' => 'Mitra Usaha Samarinda',
            'email' => 'mitra@sobatrantau.id',
            'password' => Hash::make('password123'),
            'role' => 'mitra',
            'phone' => '082255667788',
        ]);

        $job = JobListing::create([
            'user_id' => $mitra->id,
            'title' => 'Kasir & Pramuniaga Toko',
            'company' => 'Borneo Mart Samarinda',
            'sector' => 'Ritel',
            'area' => 'Samarinda Ulu',
            'address' => 'Jl. Juanda No. 45, Samarinda Ulu',
            'salary' => 3650000,
            'description' => 'Melayani transaksi kasir, menata stok rak toko, dan menjaga kebersihan area penjualan.',
            'requirements' => ['Minimal SMA/SMK', 'Jujur & komunikatif', 'Bersedia kerja shift'],
            'latitude' => -0.478912,
            'longitude' => 117.135421,
            'image' => 'perusahaan/default.jpg',
            'deadline' => now()->addDays(20),
            'status' => 'aktif',
        ]);

        Housing::create([
            'user_id' => $mitra->id,
            'name' => 'Kos Melati Juanda',
            'type' => 'campur',
            'area' => 'Samarinda Ulu',
            'address' => 'Gg. Melati Jl. Ir. H. Juanda, Samarinda Ulu',
            'price' => 850000,
            'facilities' => ['Kasur & Lemari', 'WiFi', 'Kamar Mandi Dalam', 'Parkir Motor'],
            'contact_wa' => '6282255667788',
            'latitude' => -0.477510,
            'longitude' => 117.136890,
            'image' => 'kos/kos1.jpg',
            'rating' => 4.7,
            'status' => 'aktif',
        ]);

        Eatery::create([
            'user_id' => $mitra->id,
            'name' => 'Warung Makan Sederhana Juanda',
            'area' => 'Samarinda Ulu',
            'address' => 'Jl. Juanda Dekat Simpang Air Hitam',
            'avg_price' => 15000,
            'menus' => [
                ['name' => 'Nasi Ayam Geprek + Es Teh', 'price' => 15000],
                ['name' => 'Nasi Ikan Layang Goreng + Sayur', 'price' => 14000],
                ['name' => 'Nasi Telur Dadar + Tempe', 'price' => 10000],
            ],
            'latitude' => -0.479300,
            'longitude' => 117.134900,
            'image' => 'makanan/warung1.jpg',
            'rating' => 4.6,
            'status' => 'aktif',
        ]);

        Application::create([
            'job_listing_id' => $job->id,
            'applicant_name' => 'Rizky Pratama',
            'applicant_wa' => '085211223344',
            'applicant_email' => 'rizky@example.com',
            'cover_letter' => 'Saya memiliki pengalaman 1 tahun sebagai kasir minimarket dan siap bekerja segera.',
            'status' => 'baru',
        ]);
    }
}   