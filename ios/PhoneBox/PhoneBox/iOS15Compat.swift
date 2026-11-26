import SwiftUI

/// iOS 15 stand-in for `LabeledContent` (iOS 16+), so the app runs on iPhone 7 / iOS 15.
struct InfoRow: View {
    let title: String
    let value: String
    var monospaced = false

    init(_ title: String, value: String, monospaced: Bool = false) {
        self.title = title
        self.value = value
        self.monospaced = monospaced
    }

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title)
            Spacer(minLength: 12)
            Text(value)
                .font(monospaced ? .body.monospaced() : nil)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.trailing)
        }
    }
}

extension View {
    /// Medium/large sheet detents on iOS 16+, a normal full sheet on iOS 15.
    @ViewBuilder
    func halfSheet() -> some View {
        if #available(iOS 16.0, *) {
            self.presentationDetents([.medium, .large])
        } else {
            self
        }
    }
}
