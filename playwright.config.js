const {defineConfig}=require('@playwright/test');

module.exports=defineConfig({
  testDir:'./tests/e2e',
  timeout:30000,
  fullyParallel:false,
  use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure'},
  webServer:{command:'node scripts/serve.js',url:'http://127.0.0.1:4173/index.html',reuseExistingServer:true,env:{PORT:'4173'}},
  reporter:process.env.CI?'github':'list'
});
