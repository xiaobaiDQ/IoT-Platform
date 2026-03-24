from playwright.sync_api import sync_playwright
import sys

def test_frontend():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # 1. Test login page loads
        print("=== Test 1: Login page loads ===")
        page.goto('http://localhost:3000/#/login')
        page.wait_for_load_state('networkidle')
        page.screenshot(path='/tmp/01_login.png', full_page=True)
        assert page.locator('text=IoT Platform').count() > 0, "Login page title missing"
        print("PASS: Login page renders correctly")

        # 2. Test admin login -> redirects to /admin
        print("\n=== Test 2: Admin login ===")
        page.fill('input[type="text"]', 'admin')
        page.fill('input[type="password"]', 'admin123')
        page.click('button[type="submit"]')
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(1000)
        page.screenshot(path='/tmp/02_admin_dashboard.png', full_page=True)
        url = page.url
        print(f"URL after admin login: {url}")
        assert '#/admin' in url, f"Expected /admin route, got {url}"
        print("PASS: Admin dashboard renders correctly")

        # 3. Test admin tabs (including new ones)
        print("\n=== Test 3: Admin tabs ===")
        assert page.locator('text=用户管理').count() > 0, "Users tab missing"
        assert page.locator('text=设备管理').count() > 0, "Devices tab missing"
        assert page.locator('text=数据监控').count() > 0, "Monitor tab missing"
        assert page.locator('text=MQTT调试').count() > 0, "Debug tab missing"
        assert page.locator('text=系统升级').count() > 0, "Upgrade tab missing"
        # Click devices tab
        page.click('text=设备管理')
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/03_admin_devices.png', full_page=True)
        print("PASS: Admin tabs work correctly (5 tabs)")

        # 4. Test data monitor tab
        print("\n=== Test 4: Admin data monitor ===")
        page.click('text=数据监控')
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/04_admin_monitor.png', full_page=True)
        assert page.locator('text=设备数据监控').count() > 0, "Monitor panel not showing"
        print("PASS: Data monitor tab renders")

        # 5. Test MQTT debug tab
        print("\n=== Test 5: Admin MQTT debug ===")
        page.click('text=MQTT调试')
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/05_admin_debug.png', full_page=True)
        assert page.locator('text=MQTT 调试终端').count() > 0, "Debug panel not showing"
        print("PASS: MQTT debug tab renders")

        # 6. User login with auto-redirect
        print("\n=== Test 6: User login (xiaobai) ===")
        page.evaluate("() => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.hash = '#/login'; window.location.reload(); }")
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(1000)
        page.fill('input[type="text"]', 'xiaobai')
        page.fill('input[type="password"]', '123456')
        page.click('button[type="submit"]')
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(1500)
        page.screenshot(path='/tmp/06_user_device.png', full_page=True)
        url = page.url
        print(f"URL after user login: {url}")
        assert '#/device/' in url, f"Expected /device/:id route, got {url}"
        print("PASS: User auto-redirected to device detail")

        # 7. Verify device detail: dynamic fields + control panel
        print("\n=== Test 7: Device detail + control panel ===")
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/07_device_detail_full.png', full_page=True)
        has_temp = page.locator('text=温度').count() > 0
        has_hum = page.locator('text=湿度').count() > 0
        has_control = page.locator('text=设备控制').count() > 0
        print(f"  温度 field: {has_temp}")
        print(f"  湿度 field: {has_hum}")
        print(f"  Control panel: {has_control}")
        assert has_temp, "Temperature field not rendered"
        assert has_hum, "Humidity field not rendered"
        assert has_control, "Device control panel not rendered"
        print("PASS: Dynamic fields + control panel rendered")

        browser.close()
        print("\n✓ ALL 7 TESTS PASSED")

if __name__ == '__main__':
    try:
        test_frontend()
    except Exception as e:
        print(f"\nFAILED: {e}", file=sys.stderr)
        sys.exit(1)
