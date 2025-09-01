# TabTidy - AI-Powered Tab Manager for Chrome

TabTidy is a smart, free, and open-source Chrome extension that helps you manage your browser tabs using AI-powered categorization, gentle reminders, and an archival system. Never again feel overwhelmed by dozens of open tabs!

## Features

- **AI-Powered Categorization**: Automatically categorizes your tabs into Work, Shopping, Research, Entertainment, and more. You can also provide your own OpenAI API key for enhanced categorization.
- **Smart Reminders**: Get gentle notifications when you have too many tabs open.
- **Unlimited Tab Archiving**: Save old tabs to a searchable dashboard to free up memory without losing important links. 
- **Searchable Dashboard**: Find and restore archived tabs with an easy-to-use search interface.
- **Custom Categories**: Add and manage your own custom tab categories.
- **Cross-Device Sync**: Sync your settings and archived tabs across your devices.
- **Data Portability**: Export and import your settings and archived tabs at any time.

## Installation

### From Source
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the directory containing the extension files
5. TabTidy should now appear in your extensions list and in the Chrome toolbar

### From Chrome Web Store
Coming soon!

## Usage

### Getting Started
1. Click the TabTidy icon in your Chrome toolbar to open the popup.
2. View your current tab statistics and categories.
3. Use the "Categorize All Tabs" button to organize your open tabs.
4. Archive old tabs using the "Archive Old Tabs" button.
5. Access your archived tabs by clicking "View Dashboard".

### Customizing Settings
1. Click the settings icon in the popup or navigate to the extension options page.
2. Configure reminder intervals and auto-archive settings.
3. Add your own custom categories for tabs.
4. Set up your OpenAI API key for enhanced AI categorization.
5. Enable cross-device sync.

## Technical Details

### Architecture
TabTidy is built using Chrome's Manifest V3 extension platform with the following components:
- **Background Service Worker**: Handles core functionality like tab categorization and reminders.
- **Popup UI**: Main interface for quick tab management.
- **Dashboard**: Web app for managing archived tabs.
- **Options Page**: Settings and configuration.

### Data Storage
- All data is stored locally using the `chrome.storage` API.
- No personal data is sent to external servers except for API calls to OpenAI for categorization (only when using your own API key).

### Permissions
- `tabs`: Required to manage and categorize browser tabs.
- `storage`: Required to save settings and archived tabs.
- `alarms`: Required for periodic reminders and archiving.
- `notifications`: Required to show reminder notifications.
- `activeTab`: Required to interact with the current tab.
- `scripting`: Required to inject content scripts if needed.
- `https://api.openai.com/`: Required for AI categorization (optional).

## Development

### Building from Source
1. Clone the repository.
2. Make your changes.
3. Load the extension in Chrome as described in the installation section.

### Contributing
We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for more information.

### Roadmap
- [ ] Firefox extension version
- [ ] Mobile companion app
- [ ] Advanced analytics and insights
- [ ] Team sharing features
- [ ] Integration with other productivity tools

## Privacy Policy

TabTidy respects your privacy. We do not collect or sell your personal data. The only data sent externally is URLs sent to OpenAI for categorization when you provide your own API key.

For more details, see our full [Privacy Policy](https://tabtidy.app/privacy).

## License

TabTidy is released under the MIT License. See [LICENSE](LICENSE) for more information.

## Contact

- Website: https://tabtidy.app
- Support: support@tabtidy.app
- Twitter: @tabtidy
- GitHub: https://github.com/tabtidy/tabtidy-extension

---

Thank you for using TabTidy! We hope it helps you stay organized and productive.