<?php

namespace App\Filament\Resources\Eateries\Pages;

use App\Filament\Resources\Eateries\EateryResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditEatery extends EditRecord
{
    protected static string $resource = EateryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }
}
