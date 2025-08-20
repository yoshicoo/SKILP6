#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Vercel環境ではスキップ
if (process.env.VERCEL || process.env.CI) {
  console.log('🚀 Vercel/CI環境を検出しました。セットアップをスキップします。');
  process.exit(0);
}

console.log('🚀 SKILP セットアップスクリプト');
console.log('================================\n');

// .env.localファイルのパスを定義
const envPath = path.join(process.cwd(), '.env.local');
const envExamplePath = path.join(process.cwd(), '.env.example');

// .env.localが存在しない場合、.env.exampleからコピー
if (!fs.existsSync(envPath)) {
  console.log('📝 .env.localファイルを作成しています...');
  
  if (fs.existsSync(envExamplePath)) {
    let envContent = fs.readFileSync(envExamplePath, 'utf8');
    
    // SESSION_SECRETを自動生成
    const sessionSecret = crypto.randomBytes(32).toString('hex');
    envContent = envContent.replace('your_session_secret_here_at_least_32_characters_long', sessionSecret);
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ .env.localファイルを作成しました');
    console.log('\n⚠️  重要: 以下の環境変数を設定してください:');
    console.log('   - OPENAI_API_KEY: OpenAI APIキーを設定');
    console.log('   - AUTH_USER_ID: ログイン用メールアドレス（デフォルト: test@shiftinc.jp）');
    console.log('   - AUTH_PASSWORD: ログイン用パスワード（デフォルト: p@ssword）');
  } else {
    // Vercel環境でなければエラー、そうでなければ警告のみ
    console.log('⚠️ .env.exampleファイルが見つかりません（ローカル開発環境のみ必要）');
  }
} else {
  console.log('✅ .env.localファイルは既に存在します');
}

// 環境変数のチェック
console.log('\n📋 環境変数をチェックしています...');
require('dotenv').config({ path: envPath });

const requiredEnvVars = [
  'OPENAI_API_KEY',
  'AUTH_USER_ID',
  'AUTH_PASSWORD',
  'SESSION_SECRET'
];

const missingVars = [];
const configuredVars = [];

requiredEnvVars.forEach(varName => {
  if (!process.env[varName] || process.env[varName].includes('your_')) {
    missingVars.push(varName);
  } else {
    configuredVars.push(varName);
  }
});

if (configuredVars.length > 0) {
  console.log('✅ 設定済みの環境変数:');
  configuredVars.forEach(v => console.log(`   - ${v}`));
}

if (missingVars.length > 0) {
  console.log('\n⚠️  未設定の環境変数:');
  missingVars.forEach(v => console.log(`   - ${v}`));
  console.log('\n.env.localファイルを編集して、上記の環境変数を設定してください。');
}

console.log('\n================================');
console.log('セットアップが完了しました！\n');
console.log('以下のコマンドでアプリケーションを起動してください:');
console.log('  npm run dev\n');
console.log('http://localhost:3000 でアクセスできます。');
console.log('================================\n');