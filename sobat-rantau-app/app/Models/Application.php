<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $guarded = ['id'];
public function job() { return $this->belongsTo(JobListing::class, 'job_listing_id'); }
}
