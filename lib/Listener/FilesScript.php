<?php

declare(strict_types=1);

namespace OCA\CaveViewer\Listener;

use OCA\CaveViewer\AppInfo\Application;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

/**
 * Adds "Open in Cave Viewer" to Files.
 *
 * @template-implements IEventListener<Event>
 */
class FilesScript implements IEventListener {
	public function handle(Event $event): void {
		Util::addInitScript(Application::ID, 'files');
	}
}
