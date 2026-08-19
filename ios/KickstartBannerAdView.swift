import ExpoModulesCore
import KickstartExchange
import SwiftUI

/// Corner treatment for the advert card, mirroring `ExchangeAdCornerStyle`.
enum BannerCornerStyle: String, Enumerable {
  case square
  case rounded

  var exchangeStyle: ExchangeAdCornerStyle {
    switch self {
    case .square:
      return .square
    case .rounded:
      return .rounded
    }
  }
}

/// Appearance the advert card renders with, independent of the device setting.
/// The card reads `@Environment(\.colorScheme)` and uses `.windowBackground`, so overriding
/// this is what makes it dark inside an app that draws its own dark UI.
enum BannerColorScheme: String, Enumerable {
  case system
  case light
  case dark

  var override: ColorScheme? {
    switch self {
    case .system:
      return nil
    case .light:
      return .light
    case .dark:
      return .dark
    }
  }
}

final class KickstartBannerAdProps: ExpoSwiftUI.ViewProps {
  @Field var apiKey: String = ""
  @Field var cornerStyle: BannerCornerStyle = .rounded
  @Field var colorScheme: BannerColorScheme = .system
  @Field var strokeColor: Color?
  @Field var actionTextColor: Color?
  @Field var disclosureBackgroundColor: Color?
}

// `WithHostingView` is required: without it Expo creates a virtual SwiftUI view, which
// throws when React Native mounts it directly into a UIKit parent.
struct KickstartBannerAdView: ExpoSwiftUI.View, ExpoSwiftUI.WithHostingView {
  @ObservedObject var props: KickstartBannerAdProps

  var body: some SwiftUI.View {
    // The card lays itself out vertically; React Native owns the width.
    ExpoSwiftUI.AutoSizingStack(shadowNodeProxy: props.shadowNodeProxy, axis: .vertical) {
      banner
    }
  }

  @ViewBuilder
  private var banner: some SwiftUI.View {
    if props.apiKey.isEmpty {
      // No key yet (for example while it is still loading from remote config).
      EmptyView()
    } else {
      ExchangeBannerAdView(apiKey: props.apiKey)
        .modifier(
          ExchangeAdStyle(
            cornerStyle: props.cornerStyle.exchangeStyle,
            colorScheme: props.colorScheme.override,
            strokeColor: props.strokeColor,
            actionTextColor: props.actionTextColor,
            disclosureBackgroundColor: props.disclosureBackgroundColor
          )
        )
    }
  }
}

/// Applies only the style props that were actually passed from JavaScript, leaving the
/// SDK's own defaults in place for the rest.
private struct ExchangeAdStyle: ViewModifier {
  let cornerStyle: ExchangeAdCornerStyle
  let colorScheme: ColorScheme?
  let strokeColor: Color?
  let actionTextColor: Color?
  let disclosureBackgroundColor: Color?

  func body(content: Content) -> some SwiftUI.View {
    var styled = AnyView(content.exchangeAdCornerStyle(cornerStyle))

    if let strokeColor {
      styled = AnyView(styled.exchangeAdStroke(strokeColor))
    }
    if let actionTextColor {
      styled = AnyView(styled.exchangeAdActionTextColor(actionTextColor))
    }
    if let disclosureBackgroundColor {
      styled = AnyView(styled.exchangeAdDisclosureBackgroundColor(disclosureBackgroundColor))
    }
    if let colorScheme {
      styled = AnyView(styled.environment(\.colorScheme, colorScheme))
    }

    return styled
  }
}
