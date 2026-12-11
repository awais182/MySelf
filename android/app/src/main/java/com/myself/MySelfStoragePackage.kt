package com.myself

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class MySelfStoragePackage : ReactPackage {
  @Deprecated("ReactPackage.createNativeModules is deprecated")
  override fun createNativeModules(
    reactContext: ReactApplicationContext,
  ): List<NativeModule> = listOf(MySelfStorageModule(reactContext))

  @Deprecated("ReactPackage.createViewManagers is deprecated")
  override fun createViewManagers(
    reactContext: ReactApplicationContext,
  ): List<ViewManager<*, *>> = emptyList()
}
