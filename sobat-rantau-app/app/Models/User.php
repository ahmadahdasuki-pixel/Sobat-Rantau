<?php

namespace App\Models;

use Filament\Models\Contracts\FilamentUser;
use Filament\Panel;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable implements FilamentUser
{
    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::creating(function ($user) {
            if (empty($user->role)) {
                $user->role = 'mitra';
            }
        });
    }

    public function canAccessPanel(Panel $panel): bool
    {
        return in_array($this->role, ['admin', 'mitra']);
    }
}