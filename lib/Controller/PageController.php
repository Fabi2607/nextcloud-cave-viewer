<?php

declare(strict_types=1);

namespace OCA\CaveViewer\Controller;

use OCA\CaveViewer\AppInfo\Application;
use OCP\App\IAppManager;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\FrontpageRoute;
use OCP\AppFramework\Http\Attribute\NoCSRFRequired;
use OCP\AppFramework\Http\Attribute\PublicPage;
use OCP\AppFramework\Http\ContentSecurityPolicy;
use OCP\AppFramework\Http\TemplateResponse;
use OCP\IRequest;
use OCP\IURLGenerator;

/** The page in the frame: the viewer, without a survey. The script in Files (src/files.js) hands it the file. */
class PageController extends Controller {
	public function __construct(
		IRequest $request,
		private IURLGenerator $urls,
		private IAppManager $apps,
	) {
		parent::__construct(Application::ID, $request);
	}

	// Public, as people without an account open shared surveys, too. It holds nothing of anybody's.
	#[PublicPage]
	#[NoCSRFRequired]
	#[FrontpageRoute(verb: 'GET', url: '/viewer')]
	public function viewer(): TemplateResponse {
		$app = __DIR__ . '/../../';
		$page = new TemplateResponse(Application::ID, 'viewer', [
			'script' => $this->urls->linkTo(Application::ID, 'js/viewer.js') . '?v=' . rawurlencode($this->apps->getAppVersion(Application::ID)) . '-' . filemtime($app . 'js/viewer.js'),
			'style' => file_get_contents($app . 'viewer.css'),
			'body' => file_get_contents($app . 'viewer.html'),
		], TemplateResponse::RENDER_AS_BLANK);
		$policy = new ContentSecurityPolicy();
		// Cave walls are worked out in a worker that is part of the script.
		$policy->addAllowedWorkerSrcDomain('blob:');
		$page->setContentSecurityPolicy($policy);
		return $page;
	}
}
