<?php
declare(strict_types=1);

namespace OCA\CaveViewer\AppInfo;

use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\EventDispatcher\IEventDispatcher;

class Application extends App implements IBootstrap {
    public const APP_ID = 'caveviewer';

    public function __construct() {
        parent::__construct(self::APP_ID);
    }

    public function register(IRegistrationContext $context): void {}

    public function boot(IBootContext $context): void {
        $dispatcher = $context->getServerContainer()->get(IEventDispatcher::class);
        $dispatcher->addListener(LoadAdditionalScriptsEvent::class, static function () {
            \OCP\Util::addScript(self::APP_ID, 'viewer');
        });
    }
}
