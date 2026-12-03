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
        Schema::create('applications', function (Blueprint $table) {
        $table->id();
        $table->foreignId('job_listing_id')->constrained()->cascadeOnDelete();
        $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
        $table->string('applicant_name');
        $table->string('applicant_wa');
        $table->string('applicant_email')->nullable();
        $table->text('cover_letter')->nullable();
        $table->string('cv_path')->nullable(); // Menyimpan lokasi file PDF CV di storage
        $table->enum('status', ['baru', 'ditinjau', 'wawancara', 'diterima', 'ditolak'])->default('baru');
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
