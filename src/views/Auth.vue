<template>
  <div class="auth-page">
    <div class="auth-bg">
      <div class="bg-pattern"></div>
      <div class="bg-glow bg-glow-1"></div>
      <div class="bg-glow bg-glow-2"></div>
    </div>

    <div class="auth-container">
      <div class="auth-card" :class="'view-' + currentView">
        <div class="auth-form-wrapper login-form" :class="{ active: currentView === 'login' }">
          <div class="form-header">
            <div class="logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <h1>欢迎回来</h1>
            <p>登录到紫金矿业跨境合规平台</p>
          </div>

          <form @submit.prevent="handleLogin" class="auth-form" novalidate>
            <div class="form-group" :class="{ 'has-error': errors.loginUsername }">
              <label for="login-username">用户名 / 邮箱</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input
                  id="login-username"
                  v-model="loginForm.username"
                  type="text"
                  placeholder="请输入用户名或邮箱"
                  required
                  autocomplete="username"
                  @blur="validateLoginUsername"
                  @input="clearError('loginUsername')"
                />
                <span v-if="!errors.loginUsername" class="validation-icon">
                  <svg v-if="loginForm.username" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </span>
              </div>
              <span v-if="errors.loginUsername" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.loginUsername }}
              </span>
            </div>

            <div class="form-group" :class="{ 'has-error': errors.loginPassword }">
              <label for="login-password">密码</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input
                  id="login-password"
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="请输入密码"
                  required
                  autocomplete="current-password"
                  @blur="validateLoginPassword"
                  @input="clearError('loginPassword')"
                />
                <button type="button" class="toggle-password" @click="showPassword = !showPassword" aria-label="切换密码可见性">
                  <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                </button>
              </div>
              <span v-if="errors.loginPassword" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.loginPassword }}
              </span>
            </div>

            <div class="form-options">
              <label class="checkbox-wrapper">
                <input type="checkbox" v-model="loginForm.remember" />
                <span class="checkmark"></span>
                <span class="checkbox-label">记住我</span>
              </label>
              <button type="button" class="link-btn" @click="switchView('forgot')">忘记密码？</button>
            </div>

            <Transition name="fade">
              <div v-if="loginError" class="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ loginError }}
              </div>
            </Transition>

            <button type="submit" class="btn btn-primary btn-full" :disabled="isLoading || !isLoginFormValid">
              <span v-if="isLoading" class="btn-content">
                <svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                <span>登录中...</span>
              </span>
              <span v-else>登 录</span>
            </button>

            <div class="social-login">
              <span class="divider">或</span>
              <div class="social-buttons">
                <button type="button" class="social-btn" aria-label="企业账号登录">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="6 10 12 14 18 10"/><polyline points="6 14 12 18 18 14"/></svg>
                  <span>企业登录</span>
                </button>
              </div>
            </div>
          </form>

          <div class="form-footer">
            <p>还没有账号？<button class="link-btn" @click="switchView('register')">立即注册</button></p>
          </div>
        </div>

        <div class="auth-form-wrapper register-form" :class="{ active: currentView === 'register' }">
          <div class="form-header">
            <div class="logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <h1>创建账号</h1>
            <p>加入紫金矿业跨境合规平台</p>
          </div>

          <form @submit.prevent="handleRegister" class="auth-form" novalidate>
            <div class="form-group" :class="{ 'has-error': errors.registerUsername, 'has-success': !errors.registerUsername && registerForm.username }">
              <label for="register-username">用户名</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input
                  id="register-username"
                  v-model="registerForm.username"
                  type="text"
                  placeholder="请输入用户名（3-20位字母、数字或下划线）"
                  required
                  autocomplete="username"
                  @blur="validateUsername"
                  @input="clearError('registerUsername')"
                />
                <span class="validation-icon">
                  <svg v-if="!errors.registerUsername && registerForm.username" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <svg v-else-if="errors.registerUsername" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                </span>
              </div>
              <span v-if="errors.registerUsername" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.registerUsername }}
              </span>
            </div>

            <div class="form-group" :class="{ 'has-error': errors.registerEmail, 'has-success': !errors.registerEmail && registerForm.email }">
              <label for="register-email">邮箱</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                <input
                  id="register-email"
                  v-model="registerForm.email"
                  type="email"
                  placeholder="请输入邮箱地址"
                  required
                  autocomplete="email"
                  @blur="validateEmail"
                  @input="clearError('registerEmail')"
                />
                <span class="validation-icon">
                  <svg v-if="!errors.registerEmail && registerForm.email" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <svg v-else-if="errors.registerEmail" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                </span>
              </div>
              <span v-if="errors.registerEmail" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.registerEmail }}
              </span>
            </div>

            <div class="form-group" :class="{ 'has-error': errors.registerPassword }">
              <label for="register-password">密码</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input
                  id="register-password"
                  v-model="registerForm.password"
                  :type="showRegisterPassword ? 'text' : 'password'"
                  placeholder="请设置密码（至少8位）"
                  required
                  autocomplete="new-password"
                  @input="checkPasswordStrength(); clearError('registerPassword')"
                  @blur="validateRegisterPassword"
                />
                <button type="button" class="toggle-password" @click="showRegisterPassword = !showRegisterPassword" aria-label="切换密码可见性">
                  <svg v-if="!showRegisterPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                </button>
              </div>
              <div class="password-strength">
                <div class="strength-bars">
                  <span v-for="i in 4" :key="i" class="strength-bar" :class="{ active: passwordStrength.level >= i }"></span>
                </div>
                <span class="strength-text" :class="'strength-' + passwordStrength.level">{{ passwordStrength.text }}</span>
                <div class="strength-hint" v-if="passwordStrength.hint">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>
                  {{ passwordStrength.hint }}
                </div>
              </div>
              <span v-if="errors.registerPassword" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.registerPassword }}
              </span>
            </div>

            <div class="form-group" :class="{ 'has-error': errors.registerConfirm, 'has-success': !errors.registerConfirm && registerForm.confirmPassword }">
              <label for="register-confirm">确认密码</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input
                  id="register-confirm"
                  v-model="registerForm.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="请再次输入密码"
                  required
                  autocomplete="new-password"
                  @blur="validateConfirmPassword"
                  @input="clearError('registerConfirm')"
                />
                <button type="button" class="toggle-password" @click="showConfirmPassword = !showConfirmPassword" aria-label="切换密码可见性">
                  <svg v-if="!showConfirmPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>
                </button>
              </div>
              <span v-if="errors.registerConfirm" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.registerConfirm }}
              </span>
            </div>

            <div class="form-group" :class="{ 'has-error': errors.acceptTerms }">
              <label class="checkbox-wrapper terms">
                <input type="checkbox" v-model="registerForm.acceptTerms" @change="clearError('acceptTerms')" />
                <span class="checkmark"></span>
                <span class="checkbox-label">
                  我已阅读并同意<a href="#" @click.prevent="showTerms = true">《用户服务协议》</a>和<a href="#" @click.prevent="showPrivacy = true">《隐私政策》</a>
                </span>
              </label>
              <span v-if="errors.acceptTerms" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.acceptTerms }}
              </span>
            </div>

            <Transition name="fade">
              <div v-if="registerError" class="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ registerError }}
              </div>
            </Transition>

            <Transition name="fade">
              <div v-if="registerSuccess" class="alert alert-success">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                注册成功！正在跳转...
              </div>
            </Transition>

            <button type="submit" class="btn btn-primary btn-full" :disabled="isLoading || !isRegisterFormValid">
              <span v-if="isLoading" class="btn-content">
                <svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                <span>注册中...</span>
              </span>
              <span v-else>注 册</span>
            </button>
          </form>

          <div class="form-footer">
            <p>已有账号？<button class="link-btn" @click="switchView('login')">立即登录</button></p>
          </div>
        </div>

        <div class="auth-form-wrapper forgot-form" :class="{ active: currentView === 'forgot' }">
          <div class="form-header">
            <div class="logo">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
            </div>
            <h1>找回密码</h1>
            <p>输入您的注册邮箱，我们将发送密码重置链接</p>
          </div>

          <form @submit.prevent="handleForgotPassword" class="auth-form" novalidate>
            <div class="form-group" :class="{ 'has-error': errors.forgotEmail, 'has-success': !errors.forgotEmail && forgotForm.email }">
              <label for="forgot-email">注册邮箱</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                <input
                  id="forgot-email"
                  v-model="forgotForm.email"
                  type="email"
                  placeholder="请输入注册邮箱"
                  required
                  autocomplete="email"
                  @blur="validateForgotEmail"
                  @input="clearError('forgotEmail')"
                />
                <span class="validation-icon">
                  <svg v-if="!errors.forgotEmail && forgotForm.email" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  <svg v-else-if="errors.forgotEmail" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                </span>
              </div>
              <span v-if="errors.forgotEmail" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.forgotEmail }}
              </span>
            </div>

            <div class="form-group captcha-group" :class="{ 'has-error': errors.forgotCaptcha }">
              <label for="forgot-captcha">验证码</label>
              <div class="input-wrapper">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                <input
                  id="forgot-captcha"
                  v-model="forgotForm.captcha"
                  type="text"
                  placeholder="请输入验证码"
                  required
                  maxlength="6"
                  @input="clearError('forgotCaptcha')"
                />
                <button type="button" class="captcha-btn" @click="refreshCaptcha" :disabled="captchaCooldown > 0">
                  <span v-if="captchaCooldown > 0" class="cooldown-text">{{ captchaCooldown }}s</span>
                  <span v-else>获取验证码</span>
                </button>
              </div>
              <span v-if="errors.forgotCaptcha" class="error-message">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ errors.forgotCaptcha }}
              </span>
            </div>

            <Transition name="fade">
              <div v-if="forgotError" class="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                {{ forgotError }}
              </div>
            </Transition>

            <Transition name="fade">
              <div v-if="forgotSuccess" class="alert alert-success">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                密码重置链接已发送到您的邮箱，请查收
              </div>
            </Transition>

            <button type="submit" class="btn btn-primary btn-full" :disabled="isLoading || !isForgotFormValid">
              <span v-if="isLoading" class="btn-content">
                <svg class="spinner" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                <span>发送中...</span>
              </span>
              <span v-else>发送重置链接</span>
            </button>
          </form>

          <div class="form-footer">
            <p><button class="link-btn" @click="switchView('login')">返回登录</button></p>
          </div>
        </div>
      </div>

      <div class="auth-info">
        <div class="info-content">
          <h2>紫金矿业跨境合规平台</h2>
          <p>一站式跨境矿业合规风险管理与咨询服务平台</p>
          <ul class="feature-list">
            <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> 智能合规风险分析</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> 全球政策追踪</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> 专业合规咨询服务</li>
            <li><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> 文档管理与对比</li>
          </ul>
          <div class="info-actions">
            <button class="info-btn" @click="switchView('register')">免费注册</button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showTerms" class="modal-overlay" @click.self="showTerms = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>用户服务协议</h3>
          <button class="modal-close" @click="showTerms = false" aria-label="关闭"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
        </div>
        <div class="modal-body">
          <h4>一、服务条款的接受</h4>
          <p>欢迎您使用紫金矿业跨境合规平台。本协议是您与平台之间的法律协议。</p>
          <h4>二、用户账号</h4>
          <p>您需要注册一个账号才能使用平台的完整功能。您应对您账号下的所有活动负责。</p>
          <h4>三、服务内容</h4>
          <p>平台提供跨境矿业合规风险管理与咨询服务，包括但不限于风险分析、政策追踪、文档管理等功能。</p>
          <h4>四、用户行为规范</h4>
          <p>您同意不利用平台进行任何违法或损害平台利益的行为。</p>
        </div>
      </div>
    </div>

    <div v-if="showPrivacy" class="modal-overlay" @click.self="showPrivacy = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>隐私政策</h3>
          <button class="modal-close" @click="showPrivacy = false" aria-label="关闭"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
        </div>
        <div class="modal-body">
          <h4>一、信息收集</h4>
          <p>我们收集您的个人信息，包括但不限于用户名、邮箱、联系方式等，用于提供服务和改进用户体验。</p>
          <h4>二、信息使用</h4>
          <p>您的信息将仅用于平台服务，不会泄露给第三方，除非法律要求或您明确授权。</p>
          <h4>三、信息保护</h4>
          <p>我们采用业界标准的安全措施保护您的信息，但无法保证绝对安全。</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const currentView = ref('login')
const showPassword = ref(false)
const showRegisterPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const showTerms = ref(false)
const showPrivacy = ref(false)
const captchaCooldown = ref(0)
let captchaTimer = null

const loginForm = reactive({ username: '', password: '', remember: false })
const registerForm = reactive({ username: '', email: '', password: '', confirmPassword: '', acceptTerms: false })
const forgotForm = reactive({ email: '', captcha: '' })

const errors = reactive({
  loginUsername: '', loginPassword: '', registerUsername: '', registerEmail: '',
  registerPassword: '', registerConfirm: '', acceptTerms: '', forgotEmail: '', forgotCaptcha: ''
})

const loginError = ref('')
const registerError = ref('')
const registerSuccess = ref(false)
const forgotError = ref('')
const forgotSuccess = ref(false)

const passwordStrength = reactive({ level: 0, text: '未设置', hint: '' })

const isLoginFormValid = computed(() => loginForm.username.trim() && loginForm.password.trim() && !errors.loginUsername && !errors.loginPassword)
const isRegisterFormValid = computed(() => registerForm.username.trim() && registerForm.email.trim() && registerForm.password.trim() && registerForm.confirmPassword.trim() && registerForm.acceptTerms && !errors.registerUsername && !errors.registerEmail && !errors.registerPassword && !errors.registerConfirm)
const isForgotFormValid = computed(() => forgotForm.email.trim() && forgotForm.captcha.trim() && !errors.forgotEmail && !errors.forgotCaptcha)

const switchView = (view) => {
  currentView.value = view
  clearAllErrors()
  clearAllAlerts()
  if (view === 'login') { loginForm.username = ''; loginForm.password = '' }
  else if (view === 'register') { registerForm.username = ''; registerForm.email = ''; registerForm.password = ''; registerForm.confirmPassword = ''; registerForm.acceptTerms = false; passwordStrength.level = 0; passwordStrength.text = '未设置'; passwordStrength.hint = '' }
  else if (view === 'forgot') { forgotForm.email = ''; forgotForm.captcha = '' }
}

const clearError = (field) => { if (errors[field]) errors[field] = '' }

const clearAllErrors = () => { Object.keys(errors).forEach(key => errors[key] = '') }

const clearAllAlerts = () => { loginError.value = ''; registerError.value = ''; registerSuccess.value = false; forgotError.value = ''; forgotSuccess.value = false }

const validateLoginUsername = () => {
  const username = loginForm.username.trim()
  if (!username) { errors.loginUsername = '请输入用户名或邮箱'; return false }
  errors.loginUsername = ''
  return true
}

const validateLoginPassword = () => {
  const password = loginForm.password.trim()
  if (!password) { errors.loginPassword = '请输入密码'; return false }
  if (password.length < 6) { errors.loginPassword = '密码至少需要6个字符'; return false }
  errors.loginPassword = ''
  return true
}

const validateUsername = () => {
  const username = registerForm.username.trim()
  if (!username) { errors.registerUsername = '请输入用户名'; return false }
  if (username.length < 3) { errors.registerUsername = '用户名至少需要3个字符'; return false }
  if (username.length > 20) { errors.registerUsername = '用户名不能超过20个字符'; return false }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) { errors.registerUsername = '用户名只能包含字母、数字和下划线'; return false }
  errors.registerUsername = ''
  return true
}

const validateEmail = () => {
  const email = registerForm.email.trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email) { errors.registerEmail = '请输入邮箱'; return false }
  if (!emailRegex.test(email)) { errors.registerEmail = '请输入有效的邮箱地址'; return false }
  errors.registerEmail = ''
  return true
}

const validateRegisterPassword = () => {
  const password = registerForm.password.trim()
  if (!password) { errors.registerPassword = '请设置密码'; return false }
  if (password.length < 8) { errors.registerPassword = '密码至少需要8个字符'; return false }
  errors.registerPassword = ''
  return true
}

const checkPasswordStrength = () => {
  const password = registerForm.password
  let level = 0, text = '未设置', hint = ''
  if (!password) { passwordStrength.level = 0; passwordStrength.text = '未设置'; passwordStrength.hint = ''; return }
  if (password.length >= 8) level++
  if (/\d/.test(password)) level++
  if (/[a-z]/.test(password)) level++
  if (/[A-Z]/.test(password)) level++
  if (/[^a-zA-Z0-9]/.test(password)) level++
  passwordStrength.level = Math.min(level, 4)
  switch (passwordStrength.level) {
    case 0: text = '未设置'; hint = ''; break
    case 1: text = '太弱'; hint = '请增加密码长度并包含字母和数字'; break
    case 2: text = '弱'; hint = '可以添加大写字母或特殊字符提高强度'; break
    case 3: text = '中等'; hint = '添加特殊字符可进一步提高安全性'; break
    case 4: text = '强'; hint = '密码强度良好'; break
  }
  passwordStrength.text = text
  passwordStrength.hint = hint
}

const validateConfirmPassword = () => {
  if (!registerForm.confirmPassword) { errors.registerConfirm = '请再次输入密码'; return false }
  if (registerForm.confirmPassword !== registerForm.password) { errors.registerConfirm = '两次输入的密码不一致'; return false }
  errors.registerConfirm = ''
  return true
}

const validateForgotEmail = () => {
  const email = forgotForm.email.trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!email) { errors.forgotEmail = '请输入注册邮箱'; return false }
  if (!emailRegex.test(email)) { errors.forgotEmail = '请输入有效的邮箱地址'; return false }
  errors.forgotEmail = ''
  return true
}

const handleLogin = async () => {
  clearAllErrors()
  clearAllAlerts()
  const isUsernameValid = validateLoginUsername()
  const isPasswordValid = validateLoginPassword()
  if (!isUsernameValid || !isPasswordValid) return
  isLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    const mockUser = { id: 1, username: loginForm.username, email: loginForm.username.includes('@') ? loginForm.username : loginForm.username + '@example.com', role: 'admin', name: loginForm.username }
    authStore.login(mockUser, loginForm.remember)
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (error) {
    console.error('登录失败:', error)
    loginError.value = error.message || '登录失败，请检查用户名和密码是否正确'
  } finally {
    isLoading.value = false
  }
}

const handleRegister = async () => {
  clearAllErrors()
  clearAllAlerts()
  const isUsernameValid = validateUsername()
  const isEmailValid = validateEmail()
  const isPasswordValid = validateRegisterPassword()
  const isConfirmValid = validateConfirmPassword()
  if (!registerForm.acceptTerms) errors.acceptTerms = '请阅读并同意用户协议和隐私政策'
  if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmValid || !registerForm.acceptTerms) return
  isLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    registerSuccess.value = true
    setTimeout(() => { switchView('login'); loginForm.username = registerForm.username }, 2000)
  } catch (error) {
    console.error('注册失败:', error)
    registerError.value = error.message || '注册失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

const handleForgotPassword = async () => {
  clearAllErrors()
  clearAllAlerts()
  const isEmailValid = validateForgotEmail()
  if (!forgotForm.captcha) { errors.forgotCaptcha = '请输入验证码'; return }
  if (!isEmailValid) return
  isLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1500))
    forgotSuccess.value = true
    setTimeout(() => { forgotForm.email = ''; forgotForm.captcha = ''; forgotSuccess.value = false }, 3000)
  } catch (error) {
    console.error('发送失败:', error)
    forgotError.value = error.message || '发送失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

const refreshCaptcha = () => {
  if (captchaCooldown.value > 0) return
  if (!forgotForm.email) { errors.forgotEmail = '请先输入邮箱'; return }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(forgotForm.email)) { errors.forgotEmail = '请输入有效的邮箱地址'; return }
  errors.forgotEmail = ''
  captchaCooldown.value = 60
  captchaTimer = setInterval(() => { captchaCooldown.value--; if (captchaCooldown.value <= 0) clearInterval(captchaTimer) }, 1000)
  console.log('验证码已发送到:', forgotForm.email)
}

onMounted(() => {
  if (authStore.isLoggedIn) { router.push(route.query.redirect || '/'); return }
  if (route.query.mode === 'register') switchView('register')
  else if (route.query.mode === 'forgot') switchView('forgot')
})

onUnmounted(() => { if (captchaTimer) clearInterval(captchaTimer) })
</script>

<style scoped>
:root {
  --color-primary: #C65D3B; --color-primary-dark: #B85438; --color-primary-light: #D47555;
  --color-success: #5a8a6b; --color-success-light: #93d0bd; --color-error: #b33a3a;
  --color-error-light: #f0a08d; --color-warning: #c68b39; --color-text-primary: #FAF8F5;
  --color-text-secondary: rgba(250, 248, 245, 0.7); --color-text-muted: rgba(250, 248, 245, 0.5);
  --color-bg-dark: #0D0C0A; --color-bg-card: rgba(26, 24, 20, 0.9); --color-bg-input: rgba(13, 12, 10, 0.9);
  --color-border: rgba(250, 248, 245, 0.1); --color-border-focus: rgba(198, 93, 59, 0.6);
  --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px; --radius-full: 9999px;
  --shadow-sm: 0 2px 8px rgba(0,0,0,0.3); --shadow-md: 0 4px 16px rgba(0,0,0,0.4);
  --shadow-lg: 0 20px 60px rgba(0,0,0,0.6); --shadow-glow: 0 0 40px rgba(198,93,59,0.2);
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-5: 20px;
  --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --text-xs: 12px; --text-sm: 14px; --text-base: 16px; --text-lg: 18px; --text-xl: 24px; --text-2xl: 28px;
  --duration-fast: 150ms; --duration-normal: 300ms; --duration-slow: 500ms; --ease-out-expo: cubic-bezier(0.16,1,0.3,1);
}

.auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: var(--space-6); position: relative; overflow: hidden; background: var(--color-bg-dark); }

.auth-bg { position: absolute; inset: 0; z-index: 0; }
.bg-pattern { position: absolute; inset: 0; background-image: radial-gradient(circle at 20% 50%, rgba(198,93,59,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(198,93,59,0.06) 0%, transparent 50%), radial-gradient(circle at 50% 80%, rgba(198,93,59,0.05) 0%, transparent 50%); }

.bg-glow { position: absolute; width: 600px; height: 600px; border-radius: 50%; background: radial-gradient(circle, rgba(198,93,59,0.08) 0%, transparent 70%); animation: float 10s ease-in-out infinite; }
.bg-glow-1 { top: -200px; left: -100px; animation-delay: 0s; }
.bg-glow-2 { bottom: -200px; right: -100px; animation-delay: -5s; }

@keyframes float { 0%,100% { transform: translate(0,0) scale(1); opacity: 0.6; } 50% { transform: translate(50px,-50px) scale(1.1); opacity: 0.8; } }

.auth-container { display: flex; gap: var(--space-8); max-width: 1080px; width: 100%; position: relative; z-index: 1; }

.auth-card { flex: 1; background: var(--color-bg-card); border-radius: var(--radius-xl); border: 1px solid rgba(198,93,59,0.2); box-shadow: var(--shadow-lg); overflow: hidden; position: relative; min-height: 520px; }

.auth-form-wrapper { position: absolute; top: 0; left: 0; width: 100%; height: 100%; padding: var(--space-10); opacity: 0; transform: translateX(100%); transition: all var(--duration-normal) var(--ease-out-expo); pointer-events: none; overflow-y: auto; }
.auth-form-wrapper.active { opacity: 1; transform: translateX(0); pointer-events: auto; }
.auth-card.view-login .login-form { opacity: 1; transform: translateX(0); pointer-events: auto; }
.auth-card.view-register .register-form { opacity: 1; transform: translateX(0); pointer-events: auto; }
.auth-card.view-forgot .forgot-form { opacity: 1; transform: translateX(0); pointer-events: auto; }

.form-header { text-align: center; margin-bottom: var(--space-8); }
.logo { display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 72px; background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark)); border-radius: var(--radius-lg); color: white; margin-bottom: var(--space-4); box-shadow: var(--shadow-glow); transition: transform var(--duration-fast); }
.logo:hover { transform: scale(1.05); }
.form-header h1 { font-size: var(--text-xl); font-weight: 700; color: var(--color-text-primary); margin-bottom: var(--space-2); }
.form-header p { font-size: var(--text-sm); color: var(--color-text-secondary); }

.auth-form { display: flex; flex-direction: column; gap: var(--space-5); }
.form-group { display: flex; flex-direction: column; gap: var(--space-2); transition: all var(--duration-fast); }
.form-group.has-error .input-wrapper input { border-color: var(--color-error); box-shadow: 0 0 0 3px rgba(179,58,58,0.1); }
.form-group.has-success .input-wrapper input { border-color: var(--color-success); box-shadow: 0 0 0 3px rgba(90,138,107,0.1); }
.form-group label { font-size: var(--text-sm); font-weight: 500; color: var(--color-text-primary); }

.input-wrapper { position: relative; display: flex; align-items: center; }
.input-wrapper svg:first-child { position: absolute; left: var(--space-4); color: var(--color-text-muted); pointer-events: none; }

.validation-icon { position: absolute; right: 48px; display: flex; align-items: center; color: var(--color-success); opacity: 0; transition: opacity var(--duration-fast); }
.form-group.has-success .validation-icon, .form-group.has-error .validation-icon { opacity: 1; }
.form-group.has-error .validation-icon { color: var(--color-error); }

.input-wrapper input { width: 100%; padding: var(--space-3) var(--space-4) var(--space-3) 48px; background: var(--color-bg-input); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--text-sm); color: var(--color-text-primary); transition: all var(--duration-fast); }
.input-wrapper input:focus { outline: none; border-color: var(--color-border-focus); box-shadow: 0 0 0 3px rgba(198,93,59,0.15); }
.input-wrapper input::placeholder { color: var(--color-text-muted); }

.toggle-password { position: absolute; right: var(--space-3); background: none; border: none; color: var(--color-text-muted); cursor: pointer; padding: var(--space-1); display: flex; align-items: center; justify-content: center; transition: color var(--duration-fast); }
.toggle-password:hover { color: var(--color-text-secondary); }

.password-strength { display: flex; flex-direction: column; gap: var(--space-1); margin-top: var(--space-1); }
.strength-bars { display: flex; gap: 4px; flex: 1; }
.strength-bar { height: 4px; flex: 1; background: rgba(255,255,255,0.1); border-radius: var(--radius-full); transition: all var(--duration-fast); }
.strength-bar.active:nth-child(1) { background: var(--color-error); }
.strength-bar.active:nth-child(2) { background: var(--color-warning); }
.strength-bar.active:nth-child(3) { background: #f0d4a0; }
.strength-bar.active:nth-child(4) { background: var(--color-success); }
.strength-text { font-size: var(--text-xs); font-weight: 500; }
.strength-0,.strength-1 { color: var(--color-error-light); }
.strength-2 { color: var(--color-warning); }
.strength-3 { color: #f0d4a0; }
.strength-4 { color: var(--color-success-light); }
.strength-hint { display: flex; align-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--color-text-muted); margin-top: var(--space-1); }

.error-message { display: flex; align-items: center; gap: var(--space-1); font-size: var(--text-xs); color: var(--color-error-light); margin-top: var(--space-1); animation: fadeIn var(--duration-fast); }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }

.form-options { display: flex; justify-content: space-between; align-items: center; }
.checkbox-wrapper { display: flex; align-items: center; gap: var(--space-2); cursor: pointer; user-select: none; }
.checkbox-wrapper input[type="checkbox"] { display: none; }
.checkmark { width: 18px; height: 18px; border: 2px solid rgba(250,248,245,0.3); border-radius: 4px; position: relative; transition: all var(--duration-fast); }
.checkbox-wrapper input:checked + .checkmark { background: var(--color-primary); border-color: var(--color-primary); }
.checkbox-wrapper input:checked + .checkmark::after { content: '✓'; position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); color: white; font-size: 12px; font-weight: bold; }
.checkbox-label { font-size: var(--text-sm); color: var(--color-text-secondary); }
.checkbox-wrapper.terms { flex-wrap: wrap; }
.checkbox-wrapper.terms .checkbox-label { font-size: var(--text-xs); line-height: 1.5; }
.checkbox-wrapper.terms a { color: var(--color-primary); text-decoration: none; transition: color var(--duration-fast); }
.checkbox-wrapper.terms a:hover { color: var(--color-primary-light); text-decoration: underline; }

.link-btn { background: none; border: none; color: var(--color-primary); font-size: var(--text-sm); cursor: pointer; transition: color var(--duration-fast); }
.link-btn:hover { color: var(--color-primary-light); text-decoration: underline; }

.alert { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); font-size: var(--text-sm); }
.alert-error { background: rgba(179,58,58,0.1); border: 1px solid rgba(179,58,58,0.3); color: var(--color-error-light); }
.alert-success { background: rgba(90,138,107,0.1); border: 1px solid rgba(90,138,107,0.3); color: var(--color-success-light); }

.fade-enter-active,.fade-leave-active { transition: opacity var(--duration-fast); }
.fade-enter-from,.fade-leave-to { opacity: 0; }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding: var(--space-3) var(--space-6); border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: 600; cursor: pointer; transition: all var(--duration-fast); border: none; }
.btn-primary { background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark)); color: white; box-shadow: 0 4px 12px rgba(198,93,59,0.3); }
.btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(198,93,59,0.4); }
.btn-primary:active:not(:disabled) { transform: translateY(0); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-full { width: 100%; }
.btn-content { display: flex; align-items: center; gap: var(--space-2); }
.spinner { animation: spin 1s linear infinite; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

.social-login { margin-top: var(--space-4); }
.divider { display: block; text-align: center; font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-4); position: relative; }
.divider::before, .divider::after { content: ''; position: absolute; top: 50%; width: 30%; height: 1px; background: var(--color-border); }
.divider::before { left: 0; }
.divider::after { right: 0; }
.social-buttons { display: flex; gap: var(--space-3); }
.social-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: var(--space-2); padding: var(--space-3); background: rgba(255,255,255,0.05); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-text-secondary); font-size: var(--text-sm); cursor: pointer; transition: all var(--duration-fast); }
.social-btn:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.2); }

.form-footer { margin-top: var(--space-6); text-align: center; }
.form-footer p { font-size: var(--text-sm); color: var(--color-text-secondary); }

.captcha-group .input-wrapper { display: flex; }
.captcha-group input { flex: 1; border-top-right-radius: 0; border-bottom-right-radius: 0; padding-right: var(--space-3); }
.captcha-btn { padding: 0 var(--space-4); background: var(--color-primary); color: white; border: none; border-radius: 0 var(--radius-md) var(--radius-md) 0; font-size: var(--text-xs); font-weight: 500; cursor: pointer; white-space: nowrap; transition: all var(--duration-fast); }
.captcha-btn:hover:not(:disabled) { background: var(--color-primary-dark); }
.captcha-btn:disabled { background: rgba(198,93,59,0.5); cursor: not-allowed; }
.cooldown-text { font-size: var(--text-xs); }

.auth-info { flex: 1; background: linear-gradient(135deg, rgba(198,93,59,0.1), rgba(198,93,59,0.05)); border-radius: var(--radius-xl); border: 1px solid rgba(198,93,59,0.2); padding: var(--space-10); display: flex; align-items: center; justify-content: center; }
.info-content h2 { font-size: var(--text-2xl); font-weight: 700; color: var(--color-text-primary); margin-bottom: var(--space-4); }
.info-content p { font-size: var(--text-base); color: var(--color-text-secondary); margin-bottom: var(--space-6); }
.feature-list { list-style: none; display: flex; flex-direction: column; gap: var(--space-3); margin-bottom: var(--space-8); }
.feature-list li { display: flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--color-text-primary); }
.feature-list svg { color: var(--color-primary); flex-shrink: 0; }
.info-actions { display: flex; gap: var(--space-3); }
.info-btn { padding: var(--space-3) var(--space-6); background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark)); color: white; border: none; border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: 600; cursor: pointer; transition: all var(--duration-fast); }
.info-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(198,93,59,0.4); }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-6); animation: fadeIn var(--duration-fast); }
.modal-content { background: var(--color-bg-card); border-radius: var(--radius-lg); border: 1px solid rgba(198,93,59,0.2); max-width: 600px; width: 100%; max-height: 80vh; display: flex; flex-direction: column; animation: slideUp var(--duration-normal); }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: var(--space-4) var(--space-6); border-bottom: 1px solid var(--color-border); }
.modal-header h3 { font-size: var(--text-lg); font-weight: 600; color: var(--color-text-primary); }
.modal-close { background: none; border: none; color: var(--color-text-muted); cursor: pointer; padding: var(--space-1); display: flex; align-items: center; justify-content: center; transition: color var(--duration-fast); }
.modal-close:hover { color: var(--color-text-primary); }
.modal-body { padding: var(--space-6); overflow-y: auto; }
.modal-body h4 { font-size: var(--text-sm); font-weight: 600; color: var(--color-text-primary); margin: var(--space-4) 0 var(--space-2); }
.modal-body p { font-size: var(--text-sm); color: var(--color-text-secondary); line-height: 1.6; }

@keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

@media (max-width: 900px) {
  .auth-container { flex-direction: column; max-width: 420px; }
  .auth-card { min-height: auto; }
  .auth-info { padding: var(--space-6); order: -1; }
  .info-content h2 { font-size: var(--text-xl); }
  .info-content p { font-size: var(--text-sm); }
  .info-actions { justify-content: center; }
}

@media (max-width: 480px) {
  .auth-page { padding: var(--space-4); }
  .auth-form-wrapper { padding: var(--space-6); }
  .form-header h1 { font-size: var(--text-lg); }
  .social-buttons { flex-direction: column; }
}
</style>