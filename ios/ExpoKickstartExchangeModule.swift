import ExpoModulesCore

public class ExpoKickstartExchangeModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ExpoKickstartExchange")

    View(KickstartBannerAdView.self)
  }
}
