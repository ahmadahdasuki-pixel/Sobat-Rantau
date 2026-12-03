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
        Schema::create('housings', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->cascadeOnDelete(); // Pemilik kos
        $table->string('name');
        $table->enum('type', ['putra', 'putri', 'campur'])->default('campur');
        $table->string('area');
        $table->string('address');
        $table->unsignedBigInteger('price'); // Harga per bulan
        $table->json('facilities')->nullable();
        $table->string('contact_wa')->nullable();
        $table->decimal('latitude', 10, 7)->nullable();
        $table->decimal('longitude', 10, 7)->nullable();
        $table->string('image')->nullable();
        $table->decimal('rating', 2, 1)->default(4.5);
        $table->enum('status', ['menunggu', 'aktif', 'arsip', 'ditolak'])->default('menunggu');
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('housings');
    }
};
