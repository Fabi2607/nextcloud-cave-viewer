<?php
declare(strict_types=1);

namespace OCA\CaveViewer\Migration;

use OCP\Files\IMimeTypeLoader;
use OCP\Migration\IRepairStep;
use OC\Core\Command\Maintenance\Mimetype\UpdateJS;

abstract class MimeTypeBase implements IRepairStep {
    const EXT_MIME_MAP = [
        '3d'  => ['application/x-survex-3d'],
        'lox' => ['application/x-therion-lox'],
    ];

    protected IMimeTypeLoader $mimeTypeLoader;
    protected UpdateJS $updateJS;

    public function __construct(IMimeTypeLoader $mimeTypeLoader, UpdateJS $updateJS) {
        $this->mimeTypeLoader = $mimeTypeLoader;
        $this->updateJS = $updateJS;
    }

    protected function appendToFileMapping(string $filename, array $data): void {
        $obj = [];
        if (file_exists($filename)) {
            $obj = json_decode(file_get_contents($filename), true) ?? [];
        }
        foreach ($data as $ext => $mimes) {
            $obj[$ext] = $mimes;
        }
        file_put_contents($filename, json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | (empty($obj) ? JSON_FORCE_OBJECT : 0)));
    }

    protected function removeFromFileMapping(string $filename, array $data): void {
        $obj = [];
        if (file_exists($filename)) {
            $obj = json_decode(file_get_contents($filename), true) ?? [];
        }
        foreach (array_keys($data) as $ext) {
            unset($obj[$ext]);
        }
        file_put_contents($filename, json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | (empty($obj) ? JSON_FORCE_OBJECT : 0)));
    }

    protected function appendToFileAliases(string $filename, array $data): void {
        $obj = [];
        if (file_exists($filename)) {
            $obj = json_decode(file_get_contents($filename), true) ?? [];
        }
        foreach ($data as $ext => $mimes) {
            foreach ($mimes as $mime) {
                $obj[$mime] = $ext;
            }
        }
        file_put_contents($filename, json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | (empty($obj) ? JSON_FORCE_OBJECT : 0)));
    }

    protected function removeFromFileAliases(string $filename, array $data): void {
        $obj = [];
        if (file_exists($filename)) {
            $obj = json_decode(file_get_contents($filename), true) ?? [];
        }
        foreach ($data as $mimes) {
            foreach ($mimes as $mime) {
                unset($obj[$mime]);
            }
        }
        file_put_contents($filename, json_encode($obj, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | (empty($obj) ? JSON_FORCE_OBJECT : 0)));
    }
}
