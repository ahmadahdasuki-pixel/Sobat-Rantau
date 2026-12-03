<?php

namespace App\Filament\Resources\Housings\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class HousingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('user_id')
                    ->required()
                    ->numeric(),
                TextInput::make('name')
                    ->required(),
                Select::make('type')
                    ->options(['putra' => 'Putra', 'putri' => 'Putri', 'campur' => 'Campur'])
                    ->default('campur')
                    ->required(),
                TextInput::make('area')
                    ->required(),
                TextInput::make('address')
                    ->required(),
                TextInput::make('price')
                    ->required()
                    ->numeric()
                    ->prefix('$'),
                TextInput::make('facilities'),
                TextInput::make('contact_wa'),
                TextInput::make('latitude')
                    ->numeric(),
                TextInput::make('longitude')
                    ->numeric(),
                FileUpload::make('image')
                    ->image(),
                TextInput::make('rating')
                    ->required()
                    ->numeric()
                    ->default(4.5),
                Select::make('status')
                    ->options(['menunggu' => 'Menunggu', 'aktif' => 'Aktif', 'arsip' => 'Arsip', 'ditolak' => 'Ditolak'])
                    ->default('menunggu')
                    ->required(),
            ]);
    }
}
