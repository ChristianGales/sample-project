import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  width?: string; // Optional width prop
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, width = '900px' }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'absolute', // Positioned absolutely within the container
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start', // Aligns modal to the top
        zIndex: 1000, // Adjusted z-index
      }}
    >
      <div
        style={{
          position: 'relative',
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '5px',
          width: width, // Use the width prop
          maxWidth: '90%',
          marginTop: '30px', // Space from the top
          zIndex: 1001, // Slightly higher z-index for the modal content
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: 'none',
            border: 'none',
            fontSize: '16px',
            cursor: 'pointer',
            zIndex: 1002, // Highest z-index for the close button
          }}
        >
          &times;
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
