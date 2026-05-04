<?php
declare(strict_types=1);

return [
    'routes' => [
        ['name' => 'viewer#page',  'url' => '/viewer',               'verb' => 'GET'],
        ['name' => 'viewer#asset', 'url' => '/viewer/assets/{name}', 'verb' => 'GET'],
    ],
];
