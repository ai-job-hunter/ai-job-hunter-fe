import { expect, test } from '@playwright/test'

/**
 * V2：BOSS 本机半自动连接 → 导入 JD / 草稿复制 / 导入会话
 */
test.describe('平台连接（本机半自动）', () => {
  const suffix = Date.now().toString(36)
  const username = `plat_e2e_${suffix}`
  const email = `${username}@example.com`
  const password = 'pass1234'

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    await page.goto('/register')
    await page.getByLabel('用户名').fill(username)
    await page.getByLabel('邮箱').fill(email)
    await page.getByLabel('密码', { exact: true }).fill(password)
    await page.getByLabel('确认密码').fill(password)
    await page.getByRole('button', { name: '创建账号' }).click()
    await expect(page).toHaveURL(/\/$/, { timeout: 30_000 })
    await page.close()
  })

  test('可走通 BOSS 半自动确认流', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('用户名或邮箱').fill(email)
    await page.getByLabel('密码').fill(password)
    await page.getByRole('button', { name: '登录' }).click()
    await expect(page).toHaveURL(/\/$/, { timeout: 20_000 })

    await page.goto('/platforms')
    await expect(page.getByRole('heading', { name: '平台连接' })).toBeVisible()
    await page.getByLabel('招聘平台').selectOption('BOSS')
    await page.getByRole('button', { name: '连接 BOSS直聘' }).click()
    await expect(page.getByText('BOSS直聘 工作区已就绪')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText('已连接').first()).toBeVisible()

    await page.getByLabel('岗位名（可选）').fill('E2E导入岗')
    await page.getByLabel('JD 原文').fill('负责 Vue / Java 开发，熟悉 Nuxt。')
    await page.getByRole('button', { name: '创建待确认任务' }).click()
    await expect(page.getByText('NEED_CONFIRM').first()).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: '确认执行' }).first().click()
    await expect(page.getByText('DONE').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/^已导入岗位：/).first()).toBeVisible({ timeout: 10_000 })

    await page.getByLabel('动作').selectOption('DRAFT_GREET')
    await page.getByLabel('话术内容').fill('您好，我对贵司岗位很感兴趣，期待交流。')
    await page.getByRole('button', { name: '创建待确认任务' }).click()
    await expect(page.getByText('NEED_CONFIRM').first()).toBeVisible({ timeout: 15_000 })
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.getByRole('button', { name: '确认执行' }).first().click()
    await expect(page.getByText(/已复制到剪贴板|任务已完成/)).toBeVisible({ timeout: 15_000 })

    await page.getByLabel('动作').selectOption('IMPORT_CHAT')
    await page.getByLabel('HR 称呼（可选）').fill('E2E_HR')
    await page.getByLabel('聊天原文').fill('HR: 方便聊聊吗？\n我: 方便，请问技术栈？')
    await page.getByRole('button', { name: '创建待确认任务' }).click()
    await expect(page.getByText('NEED_CONFIRM').first()).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: '确认执行' }).first().click()
    await expect(page.getByText(/已导入会话/)).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: '查看已导入会话' }).first()).toBeVisible()

    await page.goto('/resumes')
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles({
      name: `plat-resume-${suffix}.txt`,
      mimeType: 'text/plain',
      buffer: Buffer.from('E2E求职者\nJava Vue\n3年经验'),
    })
    await page.getByLabel('简历名称').fill(`平台E2E简历${suffix}`)
    await page.getByRole('button', { name: '开始上传' }).click()
    await expect(page.getByRole('link', { name: `平台E2E简历${suffix}` })).toBeVisible({
      timeout: 20_000,
    })

    await page.goto('/platforms')
    await page.getByLabel('动作').selectOption('MARK_APPLIED')
    const jobOpt = page.locator('#apply-job option').filter({ hasText: 'E2E导入岗' }).first()
    const jobVal = await jobOpt.getAttribute('value')
    expect(jobVal).toBeTruthy()
    await page.locator('#apply-job').selectOption(jobVal!)
    const resumeOpt = page
      .locator('#apply-resume option')
      .filter({ hasText: `平台E2E简历${suffix}` })
      .first()
    const resumeVal = await resumeOpt.getAttribute('value')
    expect(resumeVal).toBeTruthy()
    await page.locator('#apply-resume').selectOption(resumeVal!)
    await page.getByLabel('备注（可选）').fill('e2e 标记')
    await page.getByRole('button', { name: '创建待确认任务' }).click()
    await expect(page.getByText('NEED_CONFIRM').first()).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: '确认执行' }).first().click()
    await expect(page.getByText(/^已记入投递看板$/).first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: '查看投递看板' }).first()).toBeVisible()

    await page.getByLabel('动作').selectOption('UPDATE_APP_STATUS')
    const appOpt = page.locator('#status-app option').filter({ hasText: 'E2E导入岗' }).first()
    const appVal = await appOpt.getAttribute('value')
    expect(appVal).toBeTruthy()
    await page.locator('#status-app').selectOption(appVal!)
    await page.getByLabel('目标状态').selectOption('INTERVIEWING')
    await page.getByLabel('备注（可选）').fill('e2e 推进面试')
    await page.getByRole('button', { name: '创建待确认任务' }).click()
    await expect(page.getByText('NEED_CONFIRM').first()).toBeVisible({ timeout: 15_000 })
    await page.getByRole('button', { name: '确认执行' }).first().click()
    await expect(page.getByText(/已更新投递状态：INTERVIEWING/).first()).toBeVisible({
      timeout: 15_000,
    })

    await page.goto('/applications')
    await expect(page.getByRole('heading', { name: '投递看板' })).toBeVisible()
    await expect(page.getByText('E2E导入岗').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('heading', { name: '面试中' })).toBeVisible()
  })
})
