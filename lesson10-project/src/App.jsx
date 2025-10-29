import React, { useRef, useReducer, useEffect } from 'react';
import './App.css'; // Make sure this file exists and is styled

// ✅ Initial state for useReducer
const initialState = {
  data: [],
  isLoading: false,
  isError: false,
  searchTerm: 'react',
};

// ✅ Reducer function to manage state transitions
function storiesReducer(state, action) {
  switch (action.type) {
    case 'FETCH_INIT':
      return { ...state, isLoading: true, isError: false };
    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, data: action.payload };
    case 'FETCH_FAILURE':
      return { ...state, isLoading: false, isError: true };
    case 'REMOVE_ITEM':
      return {
        ...state,
        data: state.data.filter(item => item.objectID !== action.payload),
      };
    case 'SET_SEARCH_TERM':
      return { ...state, searchTerm: action.payload };
    default:
      throw new Error();
  }
}

function App() {
  const inputRef = useRef(); // ✅ useRef to control input focus
  const [state, dispatch] = useReducer(storiesReducer, initialState); // ✅ useReducer for state

  // ✅ useEffect to fetch data when searchTerm changes
  useEffect(() => {
    const fetchData = async () => {
      dispatch({ type: 'FETCH_INIT' });

      try {
        const response = await fetch(
          `https://hn.algolia.com/api/v1/search?query=${state.searchTerm}`
        );
        const result = await response.json();
        dispatch({ type: 'FETCH_SUCCESS', payload: result.hits });
      } catch {
        dispatch({ type: 'FETCH_FAILURE' });
      }
    };

    fetchData();
  }, [state.searchTerm]);

  // ✅ Event handler: Focus input and update search term
  const handleSearch = () => {
    inputRef.current.focus();
    dispatch({ type: 'SET_SEARCH_TERM', payload: inputRef.current.value });
  };

  // ✅ Event handler: Remove article from list
  const handleDismiss = (id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  return (
    <div className="App">
      <h1>My Articles</h1>

      {/* ✅ Input field with useRef */}
      <input ref={inputRef} type="text" defaultValue={state.searchTerm} />
      <button onClick={handleSearch}>Search</button>

      {/* ✅ Conditional rendering for error and loading */}
      {state.isError && <p>Something went wrong...</p>}
      {state.isLoading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {state.data.map(item => (
            <li key={item.objectID}>
              <a href={item.url}>{item.title}</a>
              <button onClick={() => handleDismiss(item.objectID)}>Dismiss</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;