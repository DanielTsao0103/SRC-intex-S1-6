"""Observe Mission positioning, playback and motion preferences with a fresh visitor."""
import os
from pathlib import Path
from urllib.parse import urljoin, urlsplit

from playwright.sync_api import Page, expect, sync_playwright


def position(page: Page, percent: int) -> dict:
    """Measure after the browser has presented the scroll position and applied the path."""
    return page.evaluate("""async percent => {
      const row = document.querySelector('.mission-pair');
      const center = row.getBoundingClientRect().top + row.offsetHeight / 2;
      window.scrollBy({top: center - innerHeight * percent / 100, behavior: 'instant'});
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      const copy = row.querySelector('.mission-copy').getBoundingClientRect();
      const film = row.querySelector('.mission-video').getBoundingClientRect();
      return { x:Math.round(copy.x + copy.width/2), left:Math.round(film.left), gap:film.left-copy.right,
        y:film.top-copy.bottom, overflow:document.documentElement.scrollWidth-innerWidth,
        hidden:row.querySelector('.mission-video').hasAttribute('data-path-hidden') };
    }""", percent)


def check(page: Page, base: str, width: int, reduce: bool, engine: str) -> None:
    errors = []
    movies = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda r: movies.append(r.url) if '.mp4' in r.url else None)
    page.goto(urljoin(base, '/#/'))
    mission = page.locator('.mission-pair')
    expect(mission).to_be_attached()
    page.evaluate("document.fonts.ready")
    play = mission.get_by_role('button', name='Play Our mission 0:20 silent overview')
    def shot(name: str) -> None:
        if os.getenv('MISSION_SHOTS'):
            page.screenshot(path=Path(os.environ['MISSION_SHOTS']) / f'{engine}-{width}-{name}.png')

    start = position(page, 88)
    middle = position(page, 66)
    finish = position(page, 48)
    assert all(r['overflow'] <= 1 for r in [start, middle, finish]), (start, middle, finish)
    if width > 900 and not reduce:
        assert abs(start['x'] - width / 2) < 8 and start['hidden'], start
        assert start['x'] > middle['x'] > finish['x'], (start, middle, finish)
        assert start['left'] > middle['left'] > finish['left'], (start, middle, finish)
        assert middle['gap'] > 0 and finish['gap'] > 0 and not finish['hidden'], (middle, finish)
        assert abs(position(page, 66)['x'] - middle['x']) < 2
        position(page, 88)
        play.focus()
        expect(play).to_be_focused()
        assert not position(page, 88)['hidden'], 'keyboard focus must reveal the video'
        play.blur()
    else:
        assert start['x'] == middle['x'] == finish['x'] and not start['hidden'], start
        assert (finish['y'] > 0 if width <= 900 else finish['gap'] > 0), finish
    position(page, 49)
    expect(mission.locator('.reveal')).to_have_css('opacity', '1')
    shot('reduced' if reduce else 'pair')
    assert not movies, 'No video transfer before a deliberate play action'
    mission.get_by_text('Transcript and credits').click()
    expect(mission.get_by_text('Over photos of the Solomon Islands', exact=False)).to_be_visible()
    if width > 900:
        assert position(page, 78)['x'] == finish['x'], 'Keep transcript at rest while open'
    mission.get_by_text('Transcript and credits').click()
    position(page, 48)
    assert not movies
    play.click()
    video = mission.locator('video')
    page.wait_for_function("document.querySelector('.mission-film video').currentTime > 0.15", timeout=15000)
    assert movies and video.evaluate('el=>el.controls && el.playsInline && el.duration === 20')
    if width > 900:
        assert position(page, 72)['x'] == finish['x'], 'Keep the player at rest after starting'
    assert not errors, errors
    print('PASS', engine, width, 'reduced' if reduce else 'normal', start['x'], middle['x'], finish['x'], 'on-demand playback')
    video.evaluate('el => el.pause()')
    page.close()


if __name__ == '__main__':
    url = os.environ['STAFF_TEST_URL']
    assert urlsplit(url).scheme == 'https'
    with sync_playwright() as pw:
        for name in os.environ.get('MISSION_ENGINES', 'chromium webkit').split():
            executable = os.environ.get('WEBKIT_EXECUTABLE') if name == 'webkit' else None
            browser = getattr(pw, name).launch(executable_path=executable)
            for width, reduced in [(1440, False), (1024, False), (1440, True), (390, False), (320, True)]:
                page = browser.new_page(viewport={'width':width, 'height':900}, ignore_https_errors=urlsplit(url).hostname == '127.0.0.1',
                                        reduced_motion='reduce' if reduced else 'no-preference')
                check(page, url, width, reduced, name)
            browser.close()
