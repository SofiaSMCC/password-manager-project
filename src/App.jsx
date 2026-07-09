import { useVault } from './VaultContext';
import Auth from './Auth';
import Vault from './Vault';
import './App.css';

function App() {
    const { token } = useVault();
    return token ? <Vault /> : <Auth />;
}

export default App;