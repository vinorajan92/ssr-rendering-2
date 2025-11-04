const TimeslotStep: React.FC = () => (
    <div className="step-content" ref={stepContentRef} tabIndex={-1}>
      <h2 className="step-title" id="step-title">
        {config.copy.timeLabel || 'Pick a time'}
      </h2>
      <div className="selection-summary" aria-label="Current selections">
        <div>Service: {selections.service?.name} (${selections.service?.price})</div>
        <div>Provider: {selections.provider?.name}</div>
      </div>
      {loading ? (
        <div className="loading" role="status" aria-live="polite">
          Loading available times...
        </div>
      ) : (
        <div 
          className="time-slots-virtualized"
          role="radiogroup"
          aria-labelledby="step-title"
          aria-describedby="timeslot-instructions"
        >
          <div id="timeslot-instructions" className="sr-only">
            Use arrow keys to navigate between time slots. Press Enter or Space to select.
          </div>
          {(availableData as TimeSlot[]).map((_slot, index) => (
            <TimeSlotItem 
              key={index} 
              index={index} 
              style={{}} 
              data={{ 
                slots: availableData as TimeSlot[], 
                selections, 
                handleSelection 
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );