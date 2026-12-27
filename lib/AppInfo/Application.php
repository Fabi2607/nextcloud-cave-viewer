<?php

declare(strict_types=1);

namespace OCA\CaveViewer\AppInfo;

use OCA\CaveViewer\Listener\AllowFrame;
use OCA\CaveViewer\Listener\FilesScript;
use OCA\Files\Event\LoadAdditionalScriptsEvent;
use OCA\Files_Sharing\Event\BeforeTemplateRenderedEvent;
use OCP\AppFramework\App;
use OCP\AppFramework\Bootstrap\IBootContext;
use OCP\AppFramework\Bootstrap\IBootstrap;
use OCP\AppFramework\Bootstrap\IRegistrationContext;
use OCP\Security\CSP\AddContentSecurityPolicyEvent;

class Application extends App implements IBootstrap {
	public const ID = 'caveviewer';

	public function __construct() {
		parent::__construct(self::ID);
	}

	public function register(IRegistrationContext $context): void {
		// Files, and the page of a public link.
		$context->registerEventListener(LoadAdditionalScriptsEvent::class, FilesScript::class);
		$context->registerEventListener(BeforeTemplateRenderedEvent::class, FilesScript::class);
		$context->registerEventListener(AddContentSecurityPolicyEvent::class, AllowFrame::class);
	}

	public function boot(IBootContext $context): void {
	}
}
