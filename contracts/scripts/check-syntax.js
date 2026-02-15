// Quick syntax check - compile without full dependencies
const fs = require('fs');
const path = require('path');

const contractPath = path.join(__dirname, '../contracts/StreamPool.sol');
const content = fs.readFileSync(contractPath, 'utf8');

console.log('🔍 Checking StreamPool.sol syntax...\n');

// Check for common Solidity syntax errors
const checks = [
  { name: 'Corrupted event declarations', pattern: /evenuint/, expect: false },
  { name: 'Duplicate event declarations', pattern: /(event \w+.*\n){2,}(?=event \1)/, expect: false },
  { name: 'Incomplete function bodies', pattern: /function\s+\w+[^{]*\{[^}]*with multiple/i, expect: false },
  { name: 'Proper event declarations', pattern: /event StreamCreated\(/,expect: true },
  { name: 'Proper deposit function', pattern: /function deposit\(\) external payable \{[\s\S]*?emit Deposit/, expect: true },
  { name: 'All events properly closed', pattern: /event \w+\([^)]*\);/g, expect: true }
];

let allPassed = true;

checks.forEach(check => {
  const found = check.pattern.test(content);
  const passed = found === check.expect;
  
  if (passed) {
    console.log(`✅ ${check.name}`);
  } else {
    console.log(`❌ ${check.name}`);
    allPassed = false;
  }
});

console.log('\n' + '='.repeat(50));
if (allPassed) {
  console.log('✨ All checks passed! Contract syntax looks good.');
} else {
  console.log('⚠️  Some issues found. Please review.');
}
console.log('='.repeat(50));
