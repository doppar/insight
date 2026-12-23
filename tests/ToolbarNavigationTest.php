<?php

declare(strict_types=1);

namespace Doppar\Insight\Tests;

/**
 * Ripple replaces the body when a link is followed, and browsers do not run the scripts of a
 * body that is inserted that way. The toolbar of the new page has to be built all the same.
 */
class ToolbarNavigationTest extends TestCase
{
    public function testTheToolbarIsBuiltAgainAfterRippleReplacedThePage(): void
    {
        $node = trim((string) shell_exec('command -v node 2>/dev/null'));

        if ($node === '') {
            $this->markTestSkipped('Node.js is needed to run the toolbar script.');
        }

        $output = shell_exec(escapeshellarg($node) . ' ' . escapeshellarg(__DIR__ . '/js/toolbar-navigation.cjs') . ' 2>/dev/null');

        $this->assertSame([
            'builtOnLoad' => 1,
            'builtAfterNavigation' => 1,
            'resetsAfterNavigation' => 1,
            'listeners' => 1,
            'pageWithoutToolbarIsHarmless' => true,
        ], json_decode((string) $output, true));
    }
}
