import React, { createContext, useContext, useState, ReactNode } from 'react';

type ModalType = 'alert' | 'prompt' | 'confirm';

interface ModalState {
  isOpen: boolean;
  type: ModalType;
  message: string;
  defaultValue?: string;
  resolve?: (value: any) => void;
}

interface ModalContextType {
  showAlert: (message: string) => Promise<void>;
  showConfirm: (message: string) => Promise<boolean>;
  showPrompt: (message: string, defaultValue?: string) => Promise<string | null>;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    type: 'alert',
    message: '',
  });
  
  const [inputValue, setInputValue] = useState('');

  const showAlert = (message: string): Promise<void> => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        type: 'alert',
        message,
        resolve: () => resolve(),
      });
    });
  };

  const showConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setModalState({
        isOpen: true,
        type: 'confirm',
        message,
        resolve,
      });
    });
  };

  const showPrompt = (message: string, defaultValue: string = ''): Promise<string | null> => {
    return new Promise((resolve) => {
      setInputValue(defaultValue);
      setModalState({
        isOpen: true,
        type: 'prompt',
        message,
        defaultValue,
        resolve,
      });
    });
  };

  const handleClose = (value: any = null) => {
    if (modalState.resolve) {
      if (modalState.type === 'prompt' && value !== null) {
        modalState.resolve(inputValue);
      } else {
        modalState.resolve(value);
      }
    }
    setModalState(prev => ({ ...prev, isOpen: false }));
  };

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm, showPrompt }}>
      {children}
      
      {modalState.isOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div className="fade-in" style={{
            background: '#1a1a1a',
            border: '1px solid #333',
            borderRadius: '8px',
            padding: '2rem',
            width: '90%',
            maxWidth: '400px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#fff', fontSize: '1.1rem', fontWeight: 500, lineHeight: '1.5' }}>
              {modalState.message}
            </h3>
            
            {modalState.type === 'prompt' && (
              <input 
                type="text" 
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleClose(inputValue);
                }}
                style={{
                  width: '100%',
                  padding: '0.8rem',
                  background: '#121212',
                  border: '1px solid #444',
                  color: '#fff',
                  borderRadius: '4px',
                  marginBottom: '1rem',
                  fontSize: '1rem',
                  outline: 'none'
                }}
              />
            )}
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.5rem' }}>
              {(modalState.type === 'confirm' || modalState.type === 'prompt') && (
                <button 
                  onClick={() => handleClose(modalState.type === 'confirm' ? false : null)}
                  style={{
                    background: 'transparent',
                    border: '1px solid #444',
                    color: '#ccc',
                    padding: '0.6rem 1.2rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={e=>e.currentTarget.style.background='rgba(255,255,255,0.05)'}
                  onMouseOut={e=>e.currentTarget.style.background='transparent'}
                >
                  Cancelar
                </button>
              )}
              
              <button 
                onClick={() => handleClose(modalState.type === 'confirm' ? true : (modalState.type === 'prompt' ? inputValue : undefined))}
                style={{
                  background: 'var(--accent-color)',
                  border: 'none',
                  color: '#000',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'filter 0.2s'
                }}
                onMouseOver={e=>e.currentTarget.style.filter='brightness(1.1)'}
                onMouseOut={e=>e.currentTarget.style.filter='none'}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </ModalContext.Provider>
  );
};
