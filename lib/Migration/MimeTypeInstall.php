<?php
declare(strict_types=1);

namespace OCA\CaveViewer\Migration;

require \OC::$SERVERROOT . '/3rdparty/autoload.php';

use OCP\Migration\IOutput;
use Symfony\Component\Console\Input\StringInput;
use Symfony\Component\Console\Output\ConsoleOutput;

class MimeTypeInstall extends MimeTypeBase {
    public function getName(): string {
        return 'Register MIME types for Cave Viewer';
    }

    private function inFileCache(): void {
        foreach (self::EXT_MIME_MAP as $ext => $mimes) {
            foreach ($mimes as $mime) {
                $id = $this->mimeTypeLoader->getId($mime);
                $this->mimeTypeLoader->updateFilecache($ext, $id);
            }
        }
    }

    private function inConfigFiles(): void {
        $configDir = \OC::$configDir;
        $this->appendToFileMapping($configDir . 'mimetypemapping.json', self::EXT_MIME_MAP);
        $this->appendToFileAliases($configDir . 'mimetypealiases.json', self::EXT_MIME_MAP);
        $this->updateJS->run(new StringInput(''), new ConsoleOutput());
    }

    public function run(IOutput $output): void {
        $output->info('Registering Cave Viewer MIME types...');
        $this->inFileCache();
        $this->inConfigFiles();
        $output->info('Done.');
    }
}
