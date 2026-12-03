<?php

namespace App\Filament\Resources\Applications\Schemas;

use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Textarea;
use Filament\Schemas\Schema;

class ApplicationForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('job_listing_id')
                    ->required()
                    ->numeric(),
                TextInput::make('user_id')
                    ->numeric(),
                TextInput::make('applicant_name')
                    ->required(),
                TextInput::make('applicant_wa')
                    ->required(),
                TextInput::make('applicant_email')
                    ->email(),
                Textarea::make('cover_letter')
                    ->columnSpanFull(),
                TextInput::make('cv_path'),
                Select::make('status')
                    ->options([
            'baru' => 'Baru',
            'ditinjau' => 'Ditinjau',
            'wawancara' => 'Wawancara',
            'diterima' => 'Diterima',
            'ditolak' => 'Ditolak',
        ])
                    ->default('baru')
                    ->required(),
            ]);
    }
}
