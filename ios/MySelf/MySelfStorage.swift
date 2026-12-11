import Foundation
import React

@objc(MySelfStorage)
class MySelfStorage: NSObject, RCTBridgeModule {
  static func moduleName() -> String! {
    "MySelfStorage"
  }

  @objc
  func getItem(
    _ key: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    resolve(UserDefaults.standard.string(forKey: key))
  }

  @objc
  func setItem(
    _ key: String,
    value: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    UserDefaults.standard.set(value, forKey: key)
    resolve(nil)
  }
}
