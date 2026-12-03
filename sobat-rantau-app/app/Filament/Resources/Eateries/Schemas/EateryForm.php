<?php

namespace App\Filament\Resources\Eateries\Schemas;

use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class EateryForm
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
                TextInput::make('area')
                    ->required(),
                TextInput::make('address')
                    ->required(),
                TextInput::make('avg_price')
                    ->required()
                    ->numeric()
                    ->prefix('$'),
                TextInput::make('menus'),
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
