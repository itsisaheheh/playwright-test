import { test, expect } from '@playwright/test';
import path from 'path';

//TEST 1
test('User can complete Planning and continue to Data Ingest', async ({ page }) => {

  // 1. Open website
  await page.goto('http://localhost:3000');

  // 2. Open login
  await page
    .getByRole('button', { name: 'Get Started Now' })
    .click();

  // 3. Login
  await page
    .getByPlaceholder('Username')
    .fill(process.env.TEST_USERNAME!);

  await page
    .getByPlaceholder('Password')
    .fill(process.env.TEST_PASSWORD!);

  await page
    .getByRole('button', {
      name: 'Sign In',
      exact: true
    })
    .click();

  // 4. Confirm login
  await expect(
    page.getByRole('button', { name: /My Reports/i })
  ).toBeVisible({ timeout: 15000 });

  // 5. Confirm Planning page
  await expect(
    page.getByText('Engagement Planning', { exact: true })
  ).toBeVisible();

  const startButton = page.getByRole('button', {
    name: /Start Engagement/i
  });

  // Should initially be disabled
  await expect(startButton).toBeDisabled();

  // 6. Company Name
  const companyName = page.getByPlaceholder(
    'e.g. ABC SDN. BHD.'
  );

  await companyName.fill('PLAYWRIGHT TEST SDN. BHD.');

  await expect(companyName).toHaveValue(
    'PLAYWRIGHT TEST SDN. BHD.'
  );

  // 7. Financial Year End
  const dateInputs = page.locator('input[type="date"]');

  const financialYearEnd = dateInputs.nth(0);

  await financialYearEnd.fill('2026-12-31');

  // 8. Accountant / Preparer Firm
  const accountantFirm = page.getByPlaceholder(
    'e.g. ABC Advisory Services'
  );

  await accountantFirm.fill('PLAYWRIGHT TEST FIRM');

  // 9. Date of Report
  const reportDate = dateInputs.nth(1);

  await reportDate.fill('2026-08-10');

  // 10. City
  const city = page.getByPlaceholder('e.g. Kuala Lumpur');

  await city.fill('Kuala Lumpur');

  // 11. Current Year Figures
  // Find number inputs
  const numberInputs = page.locator('input[type="number"]');

  console.log(
    'NUMBER INPUT COUNT:',
    await numberInputs.count()
  );

  // Revenue / Turnover
  const revenue = numberInputs.nth(0);
  await revenue.fill('1000000');

  // Total Assets
  const totalAssets = numberInputs.nth(1);
  await totalAssets.fill('1000000');

  // Employees
  const employees = numberInputs.nth(2);
  await employees.fill('30');

  // Verify figures
  await expect(revenue).toHaveValue('1000000');
  await expect(totalAssets).toHaveValue('1000000');
  await expect(employees).toHaveValue('30');

  // 12. Print values for us
  console.log('COMPANY:', await companyName.inputValue());
  console.log('FYE:', await financialYearEnd.inputValue());
  console.log('FIRM:', await accountantFirm.inputValue());
  console.log('REPORT DATE:', await reportDate.inputValue());
  console.log('REVENUE:', await revenue.inputValue());
  console.log('TOTAL ASSETS:', await totalAssets.inputValue());
  console.log('EMPLOYEES:', await employees.inputValue());

  // 13. NOW Start Engagement should become enabled
  await expect(startButton).toBeEnabled({
    timeout: 10000
  });

  console.log('START ENGAGEMENT ENABLED: YES');

  // 14. Click Start Engagement
  await startButton.click();

  // 15. Confirm we moved to Data Ingest
  await expect(
    page.getByText('Data Ingest', { exact: true })
  ).toBeVisible({
    timeout: 10000
  });

  console.log('DATA INGEST LOADED: YES');
});

//TEST 2
test('Data Ingest upload controls work', async ({ page }) => {
  // 1. Open website
  await page.goto('http://localhost:3000');

  // 2. Open login
  await page
    .getByRole('button', { name: 'Get Started Now' })
    .click();

  // 3. Login
  await page
    .getByPlaceholder('Username')
    .fill(process.env.TEST_USERNAME!);

  await page
    .getByPlaceholder('Password')
    .fill(process.env.TEST_PASSWORD!);

  await page
    .getByRole('button', {
      name: 'Sign In',
      exact: true
    })
    .click();

  // 4. Confirm login
  await expect(
    page.getByRole('button', { name: /My Reports/i })
  ).toBeVisible({ timeout: 15000 });

  // 5. Complete Planning
  const companyName = page.getByPlaceholder(
    'e.g. ABC SDN. BHD.'
  );

  await companyName.fill('PLAYWRIGHT TEST SDN. BHD.');

  const dateInputs = page.locator('input[type="date"]');

  await dateInputs.nth(0).fill('2026-12-31');

  const accountantFirm = page.getByPlaceholder(
    'e.g. ABC Advisory Services'
  );

  await accountantFirm.fill('PLAYWRIGHT TEST FIRM');

  await dateInputs.nth(1).fill('2026-08-10');

  // Current Year Figures
  const numberInputs = page.locator('input[type="number"]');

  await numberInputs.nth(0).fill('1000000');
  await numberInputs.nth(1).fill('1000000');
  await numberInputs.nth(2).fill('30');

  // 6. Start Engagement
  const startButton = page.getByRole('button', {
    name: /Start Engagement/i
  });

  await expect(startButton).toBeEnabled();

  await startButton.click();

  // 7. Confirm Data Ingest loaded
  await expect(
    page.getByText('Source Documents Ingest', {
      exact: true
    })
  ).toBeVisible();

  // 8. Find the three actual file inputs
  const tbUpload = page.locator('#tb-upload');
  const arUpload = page.locator('#ar-upload');
  const pyUpload = page.locator('#py-upload');

  await expect(tbUpload).toBeAttached();
  await expect(arUpload).toBeAttached();
  await expect(pyUpload).toBeAttached();

  // 9. Confirm upload labels are visible
  await expect(
    page.getByText('Upload TB', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Upload AR', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Upload PY', { exact: true })
  ).toBeVisible();

  // 10. Analyze should initially be disabled
  const analyzeButton = page.getByRole('button', {
    name: /Analyze & Verify All Documents/i
  });

  await expect(analyzeButton).toBeDisabled();

  // 11. Test "New?" checkbox
  const newOrganization = page.getByRole('checkbox');

  await expect(newOrganization).not.toBeChecked();

  await newOrganization.check();

  await expect(newOrganization).toBeChecked();

  // 12. Prior Year upload should now be disabled
  await expect(pyUpload).toBeDisabled();

  // The UI should show N/A instead of Upload PY
  await expect(
    page.getByText('N/A', { exact: true })
  ).toBeVisible();

  // 13. Analyze is still disabled because
  // TB and AR haven't been uploaded
  await expect(analyzeButton).toBeDisabled();
});

//TEST 3
test('Upload TB, AR and Prior Year documents', async ({ page }) => {

  // 1. Open website
  await page.goto('http://localhost:3000');

  // 2. Go to login
  await page
    .getByRole('button', { name: 'Get Started Now' })
    .click();

  // 3. Login
  await page
    .getByPlaceholder('Username')
    .fill(process.env.TEST_USERNAME!);

  await page
    .getByPlaceholder('Password')
    .fill(process.env.TEST_PASSWORD!);

  await page
    .getByRole('button', {
      name: 'Sign In',
      exact: true
    })
    .click();

  // 4. Confirm login successful
  await expect(
    page.getByRole('button', { name: /My Reports/i })
  ).toBeVisible({ timeout: 15000 });

  // 5. Fill Planning page
  const companyName = page.getByPlaceholder(
    'e.g. ABC SDN. BHD.'
  );

  await companyName.fill(
    'PLAYWRIGHT TEST SDN. BHD.'
  );

  // Dates
  const dateInputs = page.locator(
    'input[type="date"]'
  );

  await dateInputs
    .nth(0)
    .fill('2026-12-31');

  // Accountant firm
  const accountantFirm = page.getByPlaceholder(
    'e.g. ABC Advisory Services'
  );

  await accountantFirm.fill(
    'PLAYWRIGHT TEST FIRM'
  );

  await dateInputs
    .nth(1)
    .fill('2026-08-10');

  // 6. Current Year Figures
  const numberInputs = page.locator(
    'input[type="number"]'
  );

  // Revenue
  await numberInputs
    .nth(0)
    .fill('1000000');

  // Total Assets
  await numberInputs
    .nth(1)
    .fill('1000000');

  // Employees
  await numberInputs
    .nth(2)
    .fill('30');

  // 7. Start Engagement
  const startButton = page.getByRole(
    'button',
    { name: /Start Engagement/i }
  );

  await expect(startButton).toBeEnabled();

  await startButton.click();

  // 8. Confirm Data Ingest page
  await expect(
    page.getByText(
      'Source Documents Ingest',
      { exact: true }
    )
  ).toBeVisible({
    timeout: 10000
  });

  // 9. Locate PDF files
  const tbFile = path.join(
    process.cwd(),
    'test-files',
    'TB.pdf'
  );

  const arFile = path.join(
    process.cwd(),
    'test-files',
    'AR.pdf'
  );

  const priorYearFile = path.join(
    process.cwd(),
    'test-files',
    'Prior Year.pdf'
  );

  // 10. Find Analyze button
  const analyzeButton = page.getByRole(
    'button',
    {
      name: /Analyze & Verify All Documents/i
    }
  );

  // Should be disabled before uploading
  await expect(analyzeButton).toBeDisabled();

  // =====================================
  // UPLOAD TRIAL BALANCE
  // =====================================

  await page
    .locator('#tb-upload')
    .setInputFiles(tbFile);

  await expect(
    page.getByText(
      'TB.pdf',
      { exact: true }
    )
  ).toBeVisible();

  console.log('TB UPLOADED: YES');

  // =====================================
  // UPLOAD ANNUAL RETURN
  // =====================================

  await page
    .locator('#ar-upload')
    .setInputFiles(arFile);

  await expect(
    page.getByText(
      'AR.pdf',
      { exact: true }
    )
  ).toBeVisible();

  console.log('AR UPLOADED: YES');

  // =====================================
  // UPLOAD PRIOR YEAR
  // =====================================

  await page
    .locator('#py-upload')
    .setInputFiles(priorYearFile);

  await expect(
    page.getByText(
      'Prior Year.pdf',
      { exact: true }
    )
  ).toBeVisible();

  console.log('PRIOR YEAR UPLOADED: YES');

  // =====================================
  // CHECK ANALYZE BUTTON
  // =====================================

  await expect(
    analyzeButton
  ).toBeEnabled({
    timeout: 10000
  });

  console.log(
    'ANALYZE BUTTON ENABLED: YES'
  );

});

//TEST 4
test('Analyze uploaded financial documents', async ({ page }) => {
  // AI/document processing can take longer
  test.setTimeout(300000);

  // 1. Open website
  await page.goto('http://localhost:3000');

  // 2. Go to login
  await page
    .getByRole('button', { name: 'Get Started Now' })
    .click();

  // 3. Login
  await page
    .getByPlaceholder('Username')
    .fill(process.env.TEST_USERNAME!);

  await page
    .getByPlaceholder('Password')
    .fill(process.env.TEST_PASSWORD!);

  await page
    .getByRole('button', {
      name: 'Sign In',
      exact: true
    })
    .click();

  // 4. Confirm login
  await expect(
    page.getByRole('button', { name: /My Reports/i })
  ).toBeVisible({
    timeout: 15000
  });

  // =====================================
  // PLANNING
  // =====================================

  await page
    .getByPlaceholder('e.g. ABC SDN. BHD.')
    .fill('PLAYWRIGHT TEST SDN. BHD.');

  const dateInputs = page.locator(
    'input[type="date"]'
  );

  await dateInputs.nth(0).fill('2026-12-31');

  await page
    .getByPlaceholder('e.g. ABC Advisory Services')
    .fill('PLAYWRIGHT TEST FIRM');

  await dateInputs.nth(1).fill('2026-08-10');

  const numberInputs = page.locator(
    'input[type="number"]'
  );

  // Revenue
  await numberInputs.nth(0).fill('1000000');

  // Total Assets
  await numberInputs.nth(1).fill('1000000');

  // Employees
  await numberInputs.nth(2).fill('30');

  // 5. Start Engagement
  const startButton = page.getByRole(
    'button',
    { name: /Start Engagement/i }
  );

  await expect(startButton).toBeEnabled();

  await startButton.click();

  // =====================================
  // DATA INGEST
  // =====================================

  await expect(
    page.getByText(
      'Source Documents Ingest',
      { exact: true }
    )
  ).toBeVisible({
    timeout: 10000
  });

  // 6. Upload files
  const tbFile = path.join(
    process.cwd(),
    'test-files',
    'TB.pdf'
  );

  const arFile = path.join(
    process.cwd(),
    'test-files',
    'AR.pdf'
  );

  const priorYearFile = path.join(
    process.cwd(),
    'test-files',
    'Prior Year.pdf'
  );

  await page
    .locator('#tb-upload')
    .setInputFiles(tbFile);

  console.log('TB UPLOADED: YES');

  await page
    .locator('#ar-upload')
    .setInputFiles(arFile);

  console.log('AR UPLOADED: YES');

  await page
    .locator('#py-upload')
    .setInputFiles(priorYearFile);

  console.log('PRIOR YEAR UPLOADED: YES');

// =====================================
// ANALYZE
// =====================================

const analyzeButton = page.getByRole(
  'button',
  {
    name: /Analyze & Verify All Documents/i
  }
);

await expect(analyzeButton).toBeEnabled();

console.log('ANALYZE BUTTON ENABLED: YES');

// Click Analyze
await analyzeButton.click();

console.log('ANALYZE CLICKED: YES');

// Wait for analysis to finish
// Successful processing replaces the Analyze button
// with the Verification Summary section.
const verificationSummary = page.getByText(
  'Verification Summary',
  { exact: true }
);

await expect(verificationSummary).toBeVisible({
  timeout: 240000
});

console.log('ANALYSIS FINISHED: YES');
console.log('VERIFICATION SUMMARY VISIBLE: YES');

});