import React from 'react';
import ReactDOM from 'react-dom';
import Board from './Board';

describe('Board — initial rendering', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    ReactDOM.unmountComponentAtNode(container);
    document.body.removeChild(container);
    container = null;
  });

  it('renders three swimlanes (AC-01)', () => {
    ReactDOM.render(<Board />, container);
    expect(container.querySelectorAll('.Swimlane-column').length).toBe(3);
  });

  it('every swimlane has the Swimlane-column CSS class (AC-02)', () => {
    ReactDOM.render(<Board />, container);
    const lanes = container.querySelectorAll('.Swimlane-column');
    expect(lanes.length).toBeGreaterThan(0);
    lanes.forEach(lane => expect(lane.classList.contains('Swimlane-column')).toBe(true));
  });

  it('renders all 20 cards in the Backlog column initially (AC-03)', () => {
    ReactDOM.render(<Board />, container);
    const cols = container.querySelectorAll('.Swimlane-dragColumn');
    expect(cols[0].querySelectorAll('.Card').length).toBe(20);
  });

  it('In Progress column is empty initially (AC-04)', () => {
    ReactDOM.render(<Board />, container);
    const cols = container.querySelectorAll('.Swimlane-dragColumn');
    expect(cols[1].querySelectorAll('.Card').length).toBe(0);
  });

  it('Complete column is empty initially (AC-04)', () => {
    ReactDOM.render(<Board />, container);
    const cols = container.querySelectorAll('.Swimlane-dragColumn');
    expect(cols[2].querySelectorAll('.Card').length).toBe(0);
  });

  it('all backlog cards render with grey styling initially (AC-08)', () => {
    ReactDOM.render(<Board />, container);
    container.querySelectorAll('.Card').forEach(card => {
      expect(card.classList.contains('Card-grey')).toBe(true);
    });
  });

  it('preserves all original shipping request data (AC-11)', () => {
    const board = ReactDOM.render(<Board />, container);
    const { backlog } = board.state.clients;

    expect(backlog.length).toBe(20);
    expect(backlog.find(c => c.id === '1').name).toBe('Stark, White and Abbott');
    expect(backlog.find(c => c.id === '1').description).toBe('Cloned Optimal Architecture');
    expect(backlog.find(c => c.id === '20').name).toBe('Murphy, Lang and Ferry');
    expect(backlog.find(c => c.id === '10').name).toBe('Romaguera Inc');
  });
});

describe('Board — state transitions (AC-05, AC-06, AC-07, AC-08)', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    ReactDOM.unmountComponentAtNode(container);
    document.body.removeChild(container);
    container = null;
  });

  it('card becomes blue when moved to In Progress', () => {
    const board = ReactDOM.render(<Board />, container);

    board.setState(prev => {
      const card = prev.clients.backlog[0];
      return {
        clients: {
          backlog: prev.clients.backlog.slice(1),
          inProgress: [{ ...card, status: 'in-progress' }],
          complete: [],
        }
      };
    });

    const ipCards = container.querySelectorAll('.Swimlane-dragColumn')[1].querySelectorAll('.Card');
    expect(ipCards.length).toBe(1);
    expect(ipCards[0].classList.contains('Card-blue')).toBe(true);
  });

  it('card becomes green when moved to Complete', () => {
    const board = ReactDOM.render(<Board />, container);

    board.setState(prev => {
      const card = prev.clients.backlog[0];
      return {
        clients: {
          backlog: prev.clients.backlog.slice(1),
          inProgress: [],
          complete: [{ ...card, status: 'complete' }],
        }
      };
    });

    const doneCards = container.querySelectorAll('.Swimlane-dragColumn')[2].querySelectorAll('.Card');
    expect(doneCards.length).toBe(1);
    expect(doneCards[0].classList.contains('Card-green')).toBe(true);
  });

  it('card becomes grey when moved back to Backlog', () => {
    const board = ReactDOM.render(<Board />, container);

    // Promote card to in-progress
    board.setState(prev => ({
      clients: {
        backlog: prev.clients.backlog.slice(1),
        inProgress: [{ ...prev.clients.backlog[0], status: 'in-progress' }],
        complete: [],
      }
    }));

    // Move it back to backlog
    board.setState(prev => ({
      clients: {
        backlog: [{ ...prev.clients.inProgress[0], status: 'backlog' }, ...prev.clients.backlog],
        inProgress: [],
        complete: [],
      }
    }));

    const backlogCards = container.querySelectorAll('.Swimlane-dragColumn')[0].querySelectorAll('.Card');
    expect(backlogCards[0].classList.contains('Card-grey')).toBe(true);
  });

  it('supports same-column reordering', () => {
    const board = ReactDOM.render(<Board />, container);

    const originalFirst = board.state.clients.backlog[0];
    const originalSecond = board.state.clients.backlog[1];

    board.setState(prev => {
      const newBacklog = [...prev.clients.backlog];
      newBacklog[0] = prev.clients.backlog[1];
      newBacklog[1] = prev.clients.backlog[0];
      return { clients: { ...prev.clients, backlog: newBacklog } };
    });

    const cards = container.querySelectorAll('.Swimlane-dragColumn')[0].querySelectorAll('.Card');
    expect(cards[0].dataset.id).toBe(originalSecond.id);
    expect(cards[1].dataset.id).toBe(originalFirst.id);
  });

  it('can drop a card into a previously empty column', () => {
    const board = ReactDOM.render(<Board />, container);

    board.setState(prev => ({
      clients: {
        backlog: prev.clients.backlog.slice(1),
        inProgress: [{ ...prev.clients.backlog[0], status: 'in-progress' }],
        complete: [],
      }
    }));

    expect(
      container.querySelectorAll('.Swimlane-dragColumn')[1].querySelectorAll('.Card').length
    ).toBe(1);
  });
});

describe('Board — card count and data integrity (AC-10, AC-11)', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    ReactDOM.unmountComponentAtNode(container);
    document.body.removeChild(container);
    container = null;
  });

  it('total card count remains 20 after moving cards across lanes', () => {
    const board = ReactDOM.render(<Board />, container);

    board.setState(prev => ({
      clients: {
        backlog: prev.clients.backlog.slice(5),
        inProgress: prev.clients.backlog.slice(0, 3).map(c => ({ ...c, status: 'in-progress' })),
        complete: prev.clients.backlog.slice(3, 5).map(c => ({ ...c, status: 'complete' })),
      }
    }));

    expect(container.querySelectorAll('.Card').length).toBe(20);
  });

  it('no duplicate card IDs after multiple state transitions', () => {
    const board = ReactDOM.render(<Board />, container);

    board.setState(prev => ({
      clients: {
        backlog: prev.clients.backlog.slice(3),
        inProgress: prev.clients.backlog.slice(0, 2).map(c => ({ ...c, status: 'in-progress' })),
        complete: prev.clients.backlog.slice(2, 3).map(c => ({ ...c, status: 'complete' })),
      }
    }));

    const ids = Array.from(container.querySelectorAll('.Card')).map(el => el.dataset.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(20);
  });

  it('card data-id and data-status attributes are present on each card', () => {
    ReactDOM.render(<Board />, container);
    container.querySelectorAll('.Card').forEach(card => {
      expect(card.dataset.id).toBeTruthy();
      expect(card.dataset.status).toBe('backlog');
    });
  });
});

describe('Board — component lifecycle (AC-09, AC-12)', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    // Container may already be unmounted in the lifecycle tests below; that is fine.
    ReactDOM.unmountComponentAtNode(container);
    document.body.removeChild(container);
    container = null;
  });

  it('creates a Dragula instance after mounting (AC-09)', () => {
    const board = ReactDOM.render(<Board />, container);
    expect(board.drake).toBeTruthy();
    expect(typeof board.drake.on).toBe('function');
  });

  it('destroys the Dragula instance when the component unmounts', () => {
    const board = ReactDOM.render(<Board />, container);
    const spy = jest.spyOn(board.drake, 'destroy');

    ReactDOM.unmountComponentAtNode(container);

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
