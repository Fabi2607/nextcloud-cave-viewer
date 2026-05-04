<?php
declare(strict_types=1);

namespace OCA\CaveViewer\Migration;

require \OC::$SERVERROOT . '/3rdparty/autoload.php';

use OCP\Migration\IOutput;
use Symfony\Component\Console\Input\StringInput;
use Symfony\Component\Console\Output\ConsoleOutput;

class MimeTypeUninstall extends MimeTypeBase {
    public function getName(): string {
        return 'Unregister MIME types for Cave Viewer';
    }

    private function inFileCache(): void {
        $fallbackId = $this->mimeTypeLoader->getId('application/octet-stream');
        foreach (array_keys(self::EXT_MIME_MAP) as $ext) {
            $this->mimeTypeLoader->updateFilecache($ext, $fallbackId);
        }
    }

    private function inConfigFiles(): void {
        $configDir = \OC::$configDir;
        $this->removeFromFileMapping($configDir . 'mimetypemapping.json', self::EXT_MIME_MAP);
        $this->removeFromFileAliases($configDir . 'mimetypealiases.json', self::EXT_MIME_MAP);
        $this->updateJS->run(new StringInput(''), new ConsoleOutput());
    }

    public function run(IOutput $output): void {
        $output->info('Unregistering Cave Viewer MIME types...');
        $this->inFileCache();
        $this->inConfigFiles();
        $output->info('Done.');
    }
}
