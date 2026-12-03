<?php

namespace App\Filament\Resources\Eateries;

use App\Filament\Resources\Eateries\Pages\CreateEatery;
use App\Filament\Resources\Eateries\Pages\EditEatery;
use App\Filament\Resources\Eateries\Pages\ListEateries;
use App\Filament\Resources\Eateries\Schemas\EateryForm;
use App\Filament\Resources\Eateries\Tables\EateriesTable;
use App\Models\Eatery;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class EateryResource extends Resource
{
    protected static ?string $model = Eatery::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedRectangleStack;

    public static function form(Schema $schema): Schema
    {
        return EateryForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return EateriesTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListEateries::route('/'),
            'create' => CreateEatery::route('/create'),
            'edit' => EditEatery::route('/{record}/edit'),
        ];
    }

    public static function getEloquentQuery(): Builder
{
    $query = parent::getEloquentQuery();

    if (Auth::user()?->role === 'mitra') {
        return $query->where('user_id', Auth::id());
    }

    return $query;
}
}
