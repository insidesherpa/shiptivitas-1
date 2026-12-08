import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    // All shipping requests start in backlog (AC-03, AC-04)
    const clients = this.getClients().map(client => ({ ...client, status: 'backlog' }));
    this.state = {
      clients: {
        backlog: clients,
        inProgress: [],
        complete: [],
      }
    }
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    }
  }

  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture', 'in-progress'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation', 'complete'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface', 'backlog'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser', 'in-progress'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix', 'in-progress'],
      ['6','Boehm and Sons','Automated Systematic Paradigm', 'backlog'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy', 'backlog'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge', 'backlog'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude', 'backlog'],
      ['10','Romaguera Inc','Managed Foreground Toolset', 'backlog'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset', 'complete'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability', 'backlog'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website', 'complete'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration', 'backlog'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet', 'in-progress'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access', 'in-progress'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty', 'complete'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software', 'backlog'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline', 'backlog'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access', 'backlog'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: companyDetails[3],
    }));
  }

  componentDidMount() {
    const containers = [
      this.swimlanes.backlog.current,
      this.swimlanes.inProgress.current,
      this.swimlanes.complete.current,
    ];

    this.drake = Dragula(containers);

    this.drake.on('drop', (el, target, source) => {
      const cardId = el.dataset.id;

      // Identify which swimlane the card was dropped into
      let targetStatus;
      if (target === this.swimlanes.backlog.current) {
        targetStatus = 'backlog';
      } else if (target === this.swimlanes.inProgress.current) {
        targetStatus = 'in-progress';
      } else if (target === this.swimlanes.complete.current) {
        targetStatus = 'complete';
      } else {
        // Dropped outside a registered container — restore original position
        this.drake.cancel(true);
        return;
      }

      // Capture the drop index from the DOM while el is in its new position.
      // Dragula has already moved el into target at this point.
      const dropIndex = Array.from(target.children).indexOf(el);

      // Restore the DOM to its pre-drag state so React can reconcile
      // from a known baseline rather than fighting Dragula's DOM mutation.
      this.drake.cancel(true);

      this.setState(prevState => {
        const allCards = [
          ...prevState.clients.backlog,
          ...prevState.clients.inProgress,
          ...prevState.clients.complete,
        ];
        const draggedCard = allCards.find(c => c.id === cardId);
        if (!draggedCard) return prevState;

        const updatedCard = { ...draggedCard, status: targetStatus };

        // Remove card from whichever lane it was in
        const newBacklog = prevState.clients.backlog.filter(c => c.id !== cardId);
        const newInProgress = prevState.clients.inProgress.filter(c => c.id !== cardId);
        const newComplete = prevState.clients.complete.filter(c => c.id !== cardId);

        // Insert at the position Dragula placed it (from DOM snapshot above)
        let targetArray;
        if (targetStatus === 'backlog') targetArray = newBacklog;
        else if (targetStatus === 'in-progress') targetArray = newInProgress;
        else targetArray = newComplete;

        const insertIndex = dropIndex >= 0 ? dropIndex : targetArray.length;
        targetArray.splice(insertIndex, 0, updatedCard);

        return {
          clients: {
            backlog: newBacklog,
            inProgress: newInProgress,
            complete: newComplete,
          }
        };
      });
    });
  }

  componentWillUnmount() {
    if (this.drake) {
      this.drake.destroy();
    }
  }

  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane name={name} clients={clients} dragulaRef={ref}/>
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
