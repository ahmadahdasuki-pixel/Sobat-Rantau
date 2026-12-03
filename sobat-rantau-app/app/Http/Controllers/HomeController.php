<?php

namespace App\Http\Controllers;

use App\Models\JobListing;
use App\Models\Housing;
use App\Models\Eatery;
use App\Models\Application;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function index()
    {
        $jobs     = JobListing::where('status', 'aktif')->latest()->get();
        $housings = Housing::where('status', 'aktif')->latest()->get();
        $eateries = Eatery::where('status', 'aktif')->latest()->get();

        $stats = [
            'jobs'     => $jobs->count(),
            'housings' => $housings->count(),
            'eateries' => $eateries->count(),
        ];

        return view('home', compact('jobs', 'housings', 'eateries', 'stats'));
    }

    public function showJob($id = null)
    {
        $job = $id ? JobListing::find($id) : JobListing::where('status', 'aktif')->first();
        return view('loker', ['job' => $job, 'jobId' => $job?->id]);
    }

    public function applyJob(Request $request, $id)
    {
        $validated = $request->validate([
            'applicant_name'  => 'required|string|max:150',
            'applicant_wa'    => 'required|string|max:30',
            'applicant_email' => 'nullable|email|max:150',
            'cover_letter'    => 'nullable|string|max:1000',
            'cv'              => 'nullable|file|mimes:pdf,doc,docx|max:5120',
        ]);

        $cvPath = $request->hasFile('cv')
            ? $request->file('cv')->store('cv', 'public')
            : null;

        Application::create([
            'job_listing_id'  => $id,
            'applicant_name'  => $validated['applicant_name'],
            'applicant_wa'    => $validated['applicant_wa'],
            'applicant_email' => $validated['applicant_email'] ?? null,
            'cover_letter'    => $validated['cover_letter'] ?? null,
            'cv_path'         => $cvPath,
        ]);

        return back()->with('success', 'Lamaran dan CV berhasil dikirim ke pemilik usaha!');
    }
}