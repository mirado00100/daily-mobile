package com.mushinry.daily.lockscreen

import android.app.KeyguardManager
import android.content.Context
import android.os.Build
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Draws the app over the lock screen, and asks to unlock the phone. See src/native/lock-screen.ts. */
class LockScreenModule : Module() {
  private val keyguard: KeyguardManager?
    get() = appContext.reactContext?.getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager

  override fun definition() = ModuleDefinition {
    Name("LockScreen")

    Function("isLocked") {
      keyguard?.isKeyguardLocked ?: false
    }

    Function("showOverLockScreen") { shown: Boolean ->
      val activity = appContext.currentActivity
      if (activity != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
        activity.runOnUiThread { activity.setShowWhenLocked(shown) }
      }
    }

    AsyncFunction("unlock") { promise: Promise ->
      val activity = appContext.currentActivity
      val manager = keyguard
      if (activity == null || manager == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
        promise.resolve(false)
        return@AsyncFunction
      }
      activity.runOnUiThread {
        manager.requestDismissKeyguard(
          activity,
          object : KeyguardManager.KeyguardDismissCallback() {
            override fun onDismissSucceeded() = promise.resolve(true)
            override fun onDismissCancelled() = promise.resolve(false)
            override fun onDismissError() = promise.resolve(!manager.isKeyguardLocked)
          }
        )
      }
    }
  }
}
