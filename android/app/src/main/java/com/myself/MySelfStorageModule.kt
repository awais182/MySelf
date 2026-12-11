package com.myself

import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class MySelfStorageModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  private val preferences =
    reactContext.getSharedPreferences("myself_local_data", Context.MODE_PRIVATE)

  override fun getName(): String = "MySelfStorage"

  @ReactMethod
  fun getItem(key: String, promise: Promise) {
    promise.resolve(preferences.getString(key, null))
  }

  @ReactMethod
  fun setItem(key: String, value: String, promise: Promise) {
    if (preferences.edit().putString(key, value).commit()) {
      promise.resolve(null)
    } else {
      promise.reject("STORAGE_WRITE_FAILED", "Could not save data on this device.")
    }
  }
}
