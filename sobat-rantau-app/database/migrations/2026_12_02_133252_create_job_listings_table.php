<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('job_listings', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // Pemilik usaha
        $table->string('title');
        $table->string('company');
        $table->string('sector'); // Ritel, Administrasi, F&B, dll.
        $table->string('area');   // Samarinda Kota, Samarinda Ulu, dll.
        $table->string('address');
        $table->unsignedBigInteger('salary');
        $table->text('description');
        $table->json('requirements')->nullable();
        $table->decimal('latitude', 10, 7)->nullable();
        $table->decimal('longitude', 10, 7)->nullable();
        $table->string('image')->nullable();
        $table->date('deadline')->nullable();
        $table->enum('status', ['menunggu', 'aktif', 'arsip', 'ditolak'])->default('menunggu');
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_listings');
    }
};
