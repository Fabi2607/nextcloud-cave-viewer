<?php

declare(strict_types=1);

namespace OCA\CaveViewer\Listener;

use OCP\AppFramework\Http\EmptyContentSecurityPolicy;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Security\CSP\AddContentSecurityPolicyEvent;

/**
 * Lets Nextcloud's pages show frames from this same Nextcloud: the viewer runs in one.
 *
 * @template-implements IEventListener<Event>
 */
class AllowFrame implements IEventListener {
	public function handle(Event $event): void {
		if (!$event instanceof AddContentSecurityPolicyEvent) {
			return;
		}
		$policy = new EmptyContentSecurityPolicy();
		$policy->addAllowedFrameDomain('\'self\'');
		$event->addPolicy($policy);
	}
}
