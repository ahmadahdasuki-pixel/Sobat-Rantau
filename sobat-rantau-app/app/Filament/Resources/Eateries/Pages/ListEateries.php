<?php

namespace App\Filament\Resources\Eateries\Pages;

use App\Filament\Resources\Eateries\EateryResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;

class ListEateries extends ListRecords
{
    protected static string $resource = EateryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
